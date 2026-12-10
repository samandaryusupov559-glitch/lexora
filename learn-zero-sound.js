// Small, generated sound cues. No downloaded audio, no autoplay, and no external request.
let audio;

export function playZeroSound(kind, enabled=true, Context=globalThis.AudioContext||globalThis.webkitAudioContext){
  if(!enabled || !Context) return false;
  try{
    if(!audio || audio.state==='closed') audio=new Context();
    if(audio.state==='suspended') audio.resume().catch(()=>{});
    const notes=kind==='complete' ? [523.25,659.25,783.99]
      : kind==='correct' ? [659.25,880] : [392];
    const start=audio.currentTime+.015;
    notes.forEach((hz,i)=>{
      const at=start+i*(kind==='complete'?.105:.08), duration=kind==='retry'?.17:.13;
      const oscillator=audio.createOscillator(), gain=audio.createGain();
      oscillator.type='sine'; oscillator.frequency.value=hz;
      gain.gain.setValueAtTime(.0001,at);
      gain.gain.exponentialRampToValueAtTime(kind==='retry'?.018:.045,at+.025);
      gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
      oscillator.connect(gain);gain.connect(audio.destination);
      oscillator.start(at);oscillator.stop(at+duration+.01);
    });
    return true;
  }catch(_){return false;}
}

export function stopZeroSound(){
  if(audio){try{audio.close().catch(()=>{});}catch(_){} audio=null;}
}
