export function initAIGuide() {
  const question = document.getElementById("guide-question");
  const answer = document.getElementById("guide-answer");
  const form = document.getElementById("guide-form");
  const endpoint = import.meta.env.VITE_GUIDE_ENDPOINT;
  const examples = [
    { match: /onam|kerala|harvest/i, text: "Onam is Kerala's harvest festival. Flower carpets, boat races, and a shared feast welcome the legendary King Mahabali. In the demo, it is one of six festivals in our collection." },
    { match: /ajanta|cave|mural/i, text: "Ajanta's Buddhist rock-cut caves are celebrated for their ancient murals and prayer halls. Look for stories from the Jataka tales in the painted walls." },
    { match: /bihu|assam|majuli/i, text: "Bihu celebrates seasonal change in Assam. Majuli, a Brahmaputra river island, is also known for its satras, Sattriya dance, and handmade masks." },
    { match: /jaipur|rajasthan|pink city/i, text: "Jaipur was founded in 1727. Its pink-hued streets, block printing, blue pottery, and the astronomical instruments at Jantar Mantar make it a wonderfully layered visit." },
    { match: /varanasi|ganga|banarasi/i, text: "Varanasi is known for its riverfront traditions, devotional music, and Banarasi silk weaving. The city's ghats are especially memorable at dawn." },
    { match: /festival|celebrat/i, text: "India's festivals follow different regional calendars and traditions. Try asking Nila about Onam, Bihu, Ganesh Chaturthi, or Dev Deepawali." }
  ];

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const prompt = question.value.trim();
    if (!prompt) {
      question.focus();
      return;
    }
    answer.lastElementChild.textContent = "Nila is thinking…";
    if (endpoint) {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: prompt })
        });
        if (!response.ok) throw new Error(`Guide service returned ${response.status}.`);
        const data = await response.json();
        if (typeof data.answer !== "string" || !data.answer.trim()) throw new Error("Guide service returned no answer.");
        answer.querySelector(".demo-tag").textContent = "AI GUIDE";
        answer.lastElementChild.textContent = data.answer;
      } catch (error) {
        answer.querySelector(".demo-tag").textContent = "DEMO GUIDE";
        answer.lastElementChild.textContent = `The live guide could not answer (${error.message}). ${replyFor(prompt)}`;
      }
    } else {
      answer.querySelector(".demo-tag").textContent = "DEMO GUIDE";
      answer.lastElementChild.textContent = replyFor(prompt);
    }
  });

  function replyFor(prompt) {
    return examples.find((item) => item.match.test(prompt))?.text
      || "I'm in demo mode, so I know a handful of stories so far. Try asking about Onam, Ajanta, Bihu, Jaipur, or Varanasi.";
  }
}
