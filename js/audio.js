export function initAudio() {
  const toggle = document.querySelector(".sound-toggle");
  let Tone;
  let synth;
  let loop;
  let enabled = false;

  toggle.addEventListener("click", async () => {
    try {
      if (!enabled) {
        Tone = await import("tone");
        await Tone.start();
        synth = new Tone.Synth({
          oscillator: { type: "sine" },
          envelope: { attack: 1.8, decay: 0.2, sustain: 0.38, release: 3 }
        }).toDestination();
        synth.volume.value = -25;
        Tone.Transport.bpm.value = 52;
        loop = new Tone.Loop((time) => {
          synth.triggerAttackRelease(["D3", "A3", "E4", "A3"][Math.floor(Math.random() * 4)], "2n", time);
        }, "2m");
        loop.start(0);
        Tone.Transport.start();
        enabled = true;
        toggle.setAttribute("aria-label", "Turn ambience off");
        toggle.title = "Sound on · turn ambience off";
        toggle.classList.add("is-playing");
      } else {
        Tone.Transport.stop();
        Tone.Transport.cancel();
        loop?.dispose();
        synth?.dispose();
        loop = undefined;
        synth = undefined;
        enabled = false;
        toggle.setAttribute("aria-label", "Turn ambience on");
        toggle.title = "Sound off · optional synthesized ambience";
        toggle.classList.remove("is-playing");
      }
    } catch (error) {
      toggle.title = `Audio unavailable: ${error.message}`;
      toggle.setAttribute("aria-label", "Audio unavailable");
    }
  });
}
