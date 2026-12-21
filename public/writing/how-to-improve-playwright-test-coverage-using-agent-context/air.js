let audio;
const steps = [0, 2, 4, 7, 9, 12, 14, 16];
document.querySelectorAll('.rail button').forEach((pad, i) => {
  pad.onclick = () => {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const note = audio.createOscillator();
    const volume = audio.createGain();
    const now = audio.currentTime;
    note.frequency.value = 440 * 2 ** ((steps[i] - 9) / 12);
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(.1, now + .01);
    volume.gain.exponentialRampToValueAtTime(.0001, now + 1.2);
    note.connect(volume).connect(audio.destination);
    note.start(now);
    note.stop(now + 1.2);
    pad.classList.add('playing');
    setTimeout(() => pad.classList.remove('playing'), 370);
  };
});
