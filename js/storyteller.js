export function initStoryteller() {
  const narration = document.getElementById("call-narration");
  return (state) => {
    narration.textContent = `“Ah, ${state.name}. ${state.intro} Shall we see where the story begins?”`;
  };
}
