export function initAmbience(button) {
  let Tone;
  let sequence;
  let synth;
  let gain;
  let active = false;

  function stop() {
    if (!active || !Tone) return;
    Tone.Transport.stop(0);
    sequence?.stop(0);
    sequence?.dispose();
    synth?.dispose();
    gain?.dispose();
    sequence = null;
    synth = null;
    gain = null;
    active = false;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", "Turn ambience on");
    button.title = "Optional synthesized ambience is off";
  }

  button.addEventListener("click", async () => {
    if (active) {
      stop();
      return;
    }
    button.disabled = true;
    try {
      Tone ||= await import("tone");
      await Tone.start();
      active = true;
      gain = new Tone.Gain(0.035).toDestination();
      synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "sine" },
        envelope: { attack: 0.7, decay: 0.2, sustain: 0.35, release: 1.8 }
      }).connect(gain);
      sequence = new Tone.Sequence((time, note) => {
        if (note) synth.triggerAttackRelease(note, "2n", time);
      }, ["D4", null, "A3", null, "E4", null, "A3", null], "2n").start(0);
      Tone.Transport.bpm.value = 48;
      Tone.Transport.start();
      button.setAttribute("aria-pressed", "true");
      button.setAttribute("aria-label", "Turn ambience off");
      button.title = "Optional synthesized ambience is on";
    } catch (error) {
      stop();
      console.error("Ambient sound could not start.", error);
      const notice = document.getElementById("page-notice");
      if (notice) {
        notice.textContent = "Ambient sound could not start. The rest of the chapter is still available.";
        notice.hidden = false;
      }
    } finally {
      button.disabled = false;
    }
  });

  window.addEventListener("pagehide", stop, { once: true });
}
