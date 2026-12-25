export class RepDetector {
  private baseline:number|null = null;
  private state: 'idle' | 'pulling' | 'returning' | 'confirming' = 'idle';
  private startPosition = 0;
  private direction: 1 | -1 = 1;
  private peak = 0;
  private confirmStart = 0;
  private lastRep = 0;
  private strokeStartChannel = 0;
  private strokePeakChannel = 0;
  private pullSamples = 0;
  private lastPullDirection: 1 | -1 | 0 = 0;
  private readonly settleLockMs = 7000;
  private readonly oppositeMultiplier = 2.2;
  private warmupUntil = 0;
  private readonly warmupMs = 1000;
  private pullStartTime = 0;
  private readonly maxPullDurationMs = 2500;
  private lastValue: number | null = null;
  private readonly maxSampleJump = 130;

  constructor(
    private startThreshold = 33,
    private minimumPeak = 36,
    private fallRatio = 0.6,
    private returnThreshold = 22,
    private confirmTime = 300,
    private cooldown = 700,
    private minimumPullSamples = 1,
    private minPullDurationMs = 150,
  ){}

  feed(value:number):boolean {
    const now = Date.now();
    const diff = this.baseline !== null? value - this.baseline: 0;

    if(this.lastValue !== null && Math.abs(value - this.lastValue) > this.maxSampleJump){
      console.warn("Sample diabaikan! Glitch...");
      return false;
    }
    this.lastValue = value;

    console.log({
      state: this.state,value,
      baseline: this.baseline,
      peak: this.peak, diff,
      strokeStart: this.strokeStartChannel,
      strokePeak: this.strokePeakChannel
    });

    // INITIAL SENSOR
    if(this.baseline === null){
      this.baseline=value;
      this.warmupUntil = now + this.warmupMs;
      return false;
    }

    // CONFIRMING
    if(this.state === "confirming"){
      const distance = Math.abs(value-this.startPosition);

      if(distance <= this.returnThreshold){
        if(now-this.confirmStart >= this.confirmTime){
          this.state = "idle";
          this.peak = 0;
          this.lastRep = now;
          this.baseline = value;
          this.lastPullDirection = this.direction;

          console.log("REP DETECTED", this.getStrokeChannel(), "channel");

          return true;
        }
      }
      else {
        if(Math.abs(value-this.baseline) >= this.startThreshold){
          this.state = "pulling";
          this.startPosition = this.baseline;
          this.direction = diff>0 ? 1:-1;
          this.peak = Math.abs(diff);
          this.pullStartTime = now;
          this.strokeStartChannel = this.baseline;
          this.strokePeakChannel = value;
          this.pullSamples=0;
        }
      }
      return false;
    }

    // IDDLE
    if(this.state === "idle"){
      if(now-this.lastRep < this.cooldown){
        return false;
      }

      if(now < this.warmupUntil){
        this.baseline = value;
        this.pullSamples = 0;
        return false;
      }

      const absDiff = Math.abs(diff);
      const direction: 1 | -1 = diff > 0 ? 1 : -1;

      const withinSettleLock = now - this.lastRep < this.settleLockMs;
      const isOppositeDuringSettle =
        withinSettleLock && this.lastPullDirection !== 0 && direction !== this.lastPullDirection;
      const effectiveStartThreshold = isOppositeDuringSettle
        ? this.startThreshold * this.oppositeMultiplier
        : this.startThreshold;

      if(absDiff >= effectiveStartThreshold){
        this.pullSamples++;

        if(this.pullSamples >= this.minimumPullSamples){
          this.state="pulling";
          this.startPosition = this.baseline;
          this.direction = direction;
          this.peak = absDiff;
          this.pullStartTime = now;
          this.strokeStartChannel = this.baseline;
          this.strokePeakChannel = value;
          this.pullSamples = 0;
        }
      }
      else {
        this.pullSamples = 0;
      }

      return false;
    }

    // PULLING
    if(this.state === "pulling"){
      const delta = this.direction * (value - this.startPosition);
      const absDelta = Math.abs(delta);

      this.peak = Math.max(this.peak, absDelta);

      if(this.direction === 1) {
        this.strokePeakChannel = Math.max(this.strokePeakChannel, value);
      }
      else {
        this.strokePeakChannel = Math.min(this.strokePeakChannel, value);
      }

      const pullDuration = now - this.pullStartTime;
      const longEnoughToFinish = pullDuration >= this.minPullDurationMs;
      const hasReachedMinimum = this.peak >= this.minimumPeak;
      const isFalling = absDelta <= this.peak * this.fallRatio;

      if(hasReachedMinimum && isFalling && longEnoughToFinish) {
        this.state = "returning";
      } else if (
        Math.abs(value - this.startPosition) <= this.returnThreshold || now - this.pullStartTime > this.maxPullDurationMs
      ){
        this.state = "idle";
        this.pullSamples = 0;
      }

      return false;
    }

    // RETURNING
    if(this.state === "returning"){
      const distance = Math.abs(value - this.startPosition);

      if(distance <= this.returnThreshold){
        this.state = "confirming";
        this.confirmStart = now;
      }

      return false;
    }

    return false;
  }

  getStrokeChannel(){
    return Math.abs(this.strokePeakChannel - this.strokeStartChannel);
  }

  reset(){
    this.baseline = null;
    this.state = "idle";
    this.peak = 0;
    this.pullSamples = 0;
    this.lastRep = 0;
    this.strokeStartChannel = 0;
    this.strokePeakChannel = 0;
    this.lastPullDirection = 0;
    this.warmupUntil = 0;
    this.pullStartTime = 0;
  }
}