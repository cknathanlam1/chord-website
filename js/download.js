(() => {
  const mount = document.getElementById('download');
  if (!mount) return;

  mount.innerHTML = `
    <div class="container">
      <div class="dl-card">
        <div class="dl-glow" aria-hidden="true"></div>
        <div class="dl-intro reveal">
          <p class="eyebrow">Get Chord</p>
          <h2 class="h2">Free to download. Free to use.</h2>
          <p class="lead">Chord works with the Claude, ChatGPT and Gemini subscriptions you already have.</p>
          <a class="btn btn-primary dl-button" href="downloads/ChordSetup.exe" download>
            <svg class="dl-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 19h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            Download for Windows
          </a>
          <p class="dl-meta">Windows · Free</p>
          <!-- TODO: confirm installer file size and version number, then add them to .dl-meta -->
        </div>

        <ol class="dl-steps">
          <li class="card reveal dl-step">
            <span class="dl-step-num">1</span>
            <h3>Download and run the installer</h3>
            <p>Open ChordSetup.exe and follow the steps on screen.</p>
          </li>
          <li class="card reveal dl-step">
            <span class="dl-step-num">2</span>
            <h3>Sign in to the AI accounts you use</h3>
            <p>Connect Claude, ChatGPT, Gemini, or just the ones you have.</p>
          </li>
          <li class="card reveal dl-step">
            <span class="dl-step-num">3</span>
            <h3>Start a chat or a project</h3>
            <p>Ask a question, or hand Chord a bigger job to split up.</p>
          </li>
        </ol>

        <div class="dl-guide reveal" hidden>
          <p>New to Chord? The guide walks you through every step.</p>
          <a class="btn btn-secondary" href="guide.html">Read the guide</a>
        </div>

        <div class="dl-faq reveal">
          <h3 class="dl-faq-title">Questions</h3>
          <details class="dl-faq-item">
            <summary>Is it free?</summary>
            <p>Yes. Chord is free to download and use. You use it with your own AI subscriptions, so any costs are the ones you already pay to those services.</p>
          </details>
          <details class="dl-faq-item">
            <summary>Do I need all three AI subscriptions?</summary>
            <p>No. Chord uses the subscriptions you already have. Connect the ones you use. <!-- TODO: confirm minimum required (at least one?) --></p>
          </details>
          <details class="dl-faq-item">
            <summary>What does Chord do with my data?</summary>
            <!-- TODO: confirm privacy details before launch -->
            <p>Chord connects to Claude, ChatGPT and Gemini through your own accounts. Full privacy details are coming soon.</p>
          </details>
          <details class="dl-faq-item">
            <summary>What do I need to run it?</summary>
            <p>A Windows computer and an account with at least one of Claude, ChatGPT or Gemini. <!-- TODO: confirm minimum Windows version and other requirements (e.g. Claude Code, Codex) --></p>
          </details>
        </div>
      </div>
    </div>
  `;
})();
