document.addEventListener('DOMContentLoaded', () => {

  // ===== CONFIG =====
  const FINAL_CODE = ['4','8','2','9','1','7','3']; // keep your full 7-digit scheme
  const codeRevealed = Array(FINAL_CODE.length).fill(false);
  const revealBox = document.getElementById('reveal-box');
  const finalCodeInput = document.getElementById('final-code');
  const unlockBtn = document.getElementById('unlock-btn');
  const finalMessageEl = document.getElementById('final-message');

  function normalize(s){ return (s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(); }

  function updateRevealUI() {
    revealBox.innerHTML = '';
    for(let i=0; i<FINAL_CODE.length; i++){
      const span = document.createElement('span');
      span.className = 'reveal-digit';
      span.textContent = codeRevealed[i] ? FINAL_CODE[i] : '?';
      revealBox.appendChild(span);
    }
    const all = codeRevealed.every(Boolean);
    finalCodeInput.disabled = !all;
    unlockBtn.disabled = !all;
    if(all) finalCodeInput.focus();
  }

  function revealDigit(i) {
    if(i<0||i>=FINAL_CODE.length) return;
    if(codeRevealed[i]) return;
    codeRevealed[i] = true;
    updateRevealUI();
  }

  updateRevealUI();

  // ===== PUZZLE 1: QUIZ =====
  (function(){
    const questions = document.querySelectorAll('#quiz-section .question');
    const optionsMap = [
      ['Christian Dior','Yves Saint Laurent','Jean Paul Gaultier'],
      ['Coco Chanel','Elsa Schiaparelli','Vivienne Westwood'],
      ['Christian Louboutin','Karl Lagerfeld','Balenciaga']
    ];
    questions.forEach((q,idx)=>{
      const container = q.querySelector('.answer-container');
      optionsMap[idx].forEach(opt=>{
        const btn = document.createElement('button');
        btn.className='answer-btn';
        btn.textContent = opt;
        container.appendChild(btn);

        btn.addEventListener('click', ()=>{
          if(normalize(opt) === normalize(q.dataset.answer)){
            btn.classList.add('correct');
            container.querySelectorAll('button').forEach(b=>b.disabled=true);
            const codeIndex = parseInt(q.dataset.codeIndex,10);
            revealDigit(codeIndex);
          } else {
            btn.classList.add('wrong');
            setTimeout(()=>btn.classList.remove('wrong'),2000);
          }
        });
      });
    });
  })();


  // ===== PUZZLE 2: CROSSWORD (validated layout) =====
  (function(){
    const ROWS = 8, COLS = 8;
    const grid = Array.from({length:ROWS},()=>Array(COLS).fill(null));

    // WORDS placed so they CROSS correctly (validated)
    // clueNum values chosen in scanning order (top-left → right, down)
    const words = [
      { word: 'SHIRT', row:0, col:1, dir:'across', clueNum:1, clue:'A top without tea', codeIndex:null },
      { word: 'HAT', row:0, col:2, dir:'down', clueNum:2, clue:'For the hipsters in 2014', codeIndex:3 }, // reveals digit index 3
      { word: 'SCARF', row:1, col:0, dir:'across', clueNum:3, clue:'I looooved you purple one.. I swear..', codeIndex:4 }, // reveals digit index 4
      { word: 'SKIRT', row:1, col:0, dir:'down', clueNum:4, clue:'Used by rappers and first ladies alike', codeIndex:5 }, // reveals digit index 5 (same clue number as SCARF)
      { word: 'TIE', row:2, col:2, dir:'across', clueNum:5, clue:'Capitalist annihilation in one garment', codeIndex:null }
    ];

    // place letters into the grid array
    words.forEach(w=>{
      for(let i=0;i<w.word.length;i++){
        const r = w.row + (w.dir === 'down' ? i : 0);
        const c = w.col + (w.dir === 'across' ? i : 0);
        grid[r][c] = w.word[i];
      }
    });

    // build DOM grid
    const gridEl = document.getElementById('crossword-grid');
    gridEl.innerHTML = '';
    const startCellToNum = {};
    words.forEach(w => { startCellToNum[`${w.row},${w.col}`] = w.clueNum; });

    const wordObjects = words.map(w=>{
      const coords = [];
      for(let i=0;i<w.word.length;i++){
        const r = w.row + (w.dir === 'down' ? i : 0);
        const c = w.col + (w.dir === 'across' ? i : 0);
        coords.push({ r, c });
      }
      return { word: w.word, coords, codeIndex: w.codeIndex };
    });

    for(let r=0;r<ROWS;r++){
      const rowDiv = document.createElement('div');
      rowDiv.className = 'crossword-row';
      for(let c=0;c<COLS;c++){
        const cellDiv = document.createElement('div');
        if(grid[r][c]){
          cellDiv.className = 'crossword-cell';
          const input = document.createElement('input');
          input.maxLength = 1;
          input.autocomplete = 'off';
          input.dataset.rc = `${r},${c}`;
          input.dataset.letter = grid[r][c];
          input.setAttribute('aria-label', `cell ${r}-${c}`);
          cellDiv.appendChild(input);

          if(startCellToNum[`${r},${c}`]){
            const numDiv = document.createElement('div');
            numDiv.className = 'crossword-number';
            numDiv.textContent = startCellToNum[`${r},${c}`];
            cellDiv.appendChild(numDiv);
          }
        } else {
          cellDiv.className = 'crossword-cell blocked';
        }
        rowDiv.appendChild(cellDiv);
      }
      gridEl.appendChild(rowDiv);
    }

    // show descriptive clues (not answers)
    const acrossEl = document.getElementById('across-clues');
    const downEl = document.getElementById('down-clues');
    acrossEl.innerHTML = '';
    downEl.innerHTML = '';
   words.filter(w=>w.dir==='across').forEach(w=>{
  const li = document.createElement('li');
  li.textContent = w.clue; // ✅ remove duplicate numbering
  acrossEl.appendChild(li);
});
words.filter(w=>w.dir==='down').forEach(w=>{
  const li = document.createElement('li');
  li.textContent = w.clue; // ✅ remove duplicate numbering
  downEl.appendChild(li);
});


    // validate and reveal logic: only reveal grid's code digits when **ALL** crossword words are correct
    function checkAllWords(){
      let allCorrect = true;
      wordObjects.forEach(w=>{
        let wordCorrect = true;
        w.coords.forEach(c=>{
          const inp = document.querySelector(`input[data-rc="${c.r},${c.c}"]`);
          const expected = inp.dataset.letter.toUpperCase();
          if(inp.value.toUpperCase() === expected){
            inp.parentNode.classList.add('correct');
          } else {
            inp.parentNode.classList.remove('correct');
            wordCorrect = false;
          }
        });
        if(!wordCorrect) allCorrect = false;
      });

      if(allCorrect){
        // reveal ONLY the crossword-related digits (3,4,5) once the whole crossword is complete
        words.filter(w => (w.codeIndex !== null && w.codeIndex !== undefined)).forEach(w => {
          revealDigit(w.codeIndex);
        });
      }
    }

    document.querySelectorAll('#crossword-grid input').forEach(inp=>{
      inp.addEventListener('input', ()=>{
        inp.value = inp.value.toUpperCase().slice(0,1);
        checkAllWords();
      });
      // allow arrow navigation and Backspace behavior
      inp.addEventListener('keydown', (e) => {
        const [r,c] = inp.dataset.rc.split(',').map(Number);
        if(e.key === 'Backspace' && !inp.value){
          // move focus back to previous cell in same across word if exists
        }
        // (Optional) you can implement arrow navigation here.
      });
    });

  })();


  // ===== PUZZLE 3: BRAND INPUT =====
  (function(){
    const brandInput = document.getElementById('brand-input');
    const brandList = document.getElementById('brand-list');
    const brands = [
      ['miu miu','miumiu','miu-miu','miu mui'],
      ['moschino', 'mochino'],
      ['missoni'],
      ['maison margiela','margiela','margiella'],
      ['michael kors','michaelkors'],
      ['moncler','monclerc'],
      ['mango'],
      ['maxmara','Max Mara'],
      ['maje'],
      ['mango'],
      ['Massimo Dutti'],
    ];
    const accepted = new Set();

    brandInput.addEventListener('keypress', e=>{
      if(e.key !== 'Enter') return;
      e.preventDefault();
      const raw = brandInput.value.trim();
      if(!raw) return;

      let matched = null;
      for(const group of brands){
        for(const alias of group){
          if(normalize(alias) === normalize(raw)){ matched = group[0]; break; }
        }
        if(matched) break;
      }

     if (matched && !accepted.has(matched)) {
  accepted.add(matched);
  const li = document.createElement('li');
  li.className = 'brand-chip';
  li.textContent = matched;
  brandList.appendChild(li);

  // ✅ Only reveal when at least 3 correct brands are found
  if (accepted.size >= 3) {
    revealDigit(6);
  }
}

      brandInput.value = '';
    });
  })();

    // ===== FINAL CODE BUTTON =====
  unlockBtn.addEventListener('click', ()=>{
    if(finalCodeInput.value === FINAL_CODE.join('')){
      finalMessageEl.innerHTML = `
        <h3>🎁 Surprise Unlocked!</h3>
        <p>Bravo! You are officially a fashionista!!<br>
        Though if you want to be the true Blair Waldorf of this world, you might have to learn how to sew:
        <a href="https://www.couturedoree.com/cours-collectifs/abonnement-stage/couture/p/initiationjuillet" target="_blank" rel="noopener">Sewing Workshop</a>.</p>
      `;
      finalMessageEl.classList.add('active'); // ✅ triggers fade-in animation
    } else {
      finalCodeInput.style.borderColor = '#fca5a5';
      setTimeout(()=>finalCodeInput.style.borderColor = '#cbd5e1', 1500);
    }

});
