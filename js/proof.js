(() => {
  const mount = document.getElementById('proof');
  if (!mount) return;

  mount.innerHTML = `
    <div class="container">
      <div class="proof-head reveal">
        <p class="eyebrow">Proof</p>
        <h2 class="h2">How do we know this works?</h2>
      </div>

      <div class="proof-grid">
        <div class="proof-story">
          <div class="card proof-built reveal">
            <h3>Built with Chord</h3>
            <p>This website was almost entirely built by Chord's AIs working together. The only parts Chord didn't make were things that already existed: the logo and the installer.</p>
          </div>

          <div class="proof-test reveal">
            <h3>The test</h3>
            <p class="lead">Chord built the same website <strong>1.8x faster</strong> than Claude Code alone by splitting the project into 3 sub-projects and working in parallel.</p>
            <p>Because the work was shared across several AI agents, Chord also used fewer tokens (the units AI services count your usage in), and the finished site was just as good or better.</p>
            <p>We gave Claude Code and Chord the same job: build a bakery website with a menu, cart, checkout and admin page.</p>
          </div>
        </div>

        <div class="card proof-results reveal">
          <p class="proof-stat"><strong>1.8x</strong> <span>faster</span></p>
          <ul class="proof-bars">
            <li class="proof-bar">
              <span class="proof-bar-label">Chord</span>
              <span class="proof-bar-time">7:39</span>
              <span class="proof-bar-track" aria-hidden="true"><span class="proof-bar-fill" style="--w:56%"></span></span>
            </li>
            <li class="proof-bar">
              <span class="proof-bar-label">Claude Code alone</span>
              <span class="proof-bar-time">13:34</span>
              <span class="proof-bar-track" aria-hidden="true"><span class="proof-bar-fill" style="--w:100%"></span></span>
            </li>
          </ul>
          <p class="proof-caption">Minutes from the prompt to a finished site</p>
          <p class="proof-why">Chord split the job into 3 parts that ran at the same time.</p>
        </div>
      </div>
    </div>
  `;

  if (window.ChordReveal) mount.querySelectorAll('.reveal').forEach(el => window.ChordReveal.observe(el));
})();
