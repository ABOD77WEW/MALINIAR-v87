const fs = require('fs');
// Read the file as a buffer to avoid encoding issues
const buffer = fs.readFileSync('style.css');

// Find the index of the last valid string
const searchStr = "box-shadow: 0 0 15px var(--accent-color);\r\n}";
const searchStr2 = "box-shadow: 0 0 15px var(--accent-color);\n}";

let validText = fs.readFileSync('style.css', 'utf8');
let idx = validText.indexOf(searchStr);
if (idx === -1) idx = validText.indexOf(searchStr2);

if (idx !== -1) {
    let cleanText = validText.slice(0, idx + searchStr.length);
    
    // Add the missing tab-content CSS and the Characters Matrix CSS
    const newCSS = `

/* ==========================================================================
   TAB CONTENT VISIBILITY FIX
   ========================================================================== */
.tab-content {
    display: none;
    animation: fadeIn 0.4s ease-out;
}

.tab-content.active {
    display: block;
}

/* ==========================================================================
   CHARACTERS MATRIX STYLES
   ========================================================================== */
.characters-section {
    padding: 60px 0;
}

.character-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 30px;
    margin-top: 40px;
}

.premium-card {
    background: var(--surface-color);
    border-radius: 24px;
    overflow: hidden;
    position: relative;
    border: 2px solid var(--border-color);
    box-shadow: 0 10px 30px rgba(0,0,0,0.3), 0 8px 0 var(--border-color);
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    display: flex;
    flex-direction: column;
}

.premium-card:hover {
    transform: translateY(-10px);
    border-color: var(--accent-color);
    box-shadow: 0 15px 40px rgba(0,0,0,0.5), 0 8px 0 var(--accent-color);
}

.char-image-container {
    height: 320px;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: flex-end;
    justify-content: center;
}

.char-backdrop {
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, var(--accent-color) 0%, transparent 60%);
    opacity: 0.15;
    transition: opacity 0.4s ease, transform 0.6s ease;
    z-index: 0;
}

.premium-card:hover .char-backdrop {
    opacity: 0.3;
    transform: scale(1.1) rotate(5deg);
}

.char-render {
    height: 95%;
    width: auto;
    object-fit: contain;
    z-index: 1;
    transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    filter: drop-shadow(0 10px 15px rgba(0,0,0,0.5));
}

.premium-card:hover .char-render {
    transform: scale(1.08) translateY(-10px);
}

.char-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 60%;
    background: linear-gradient(to top, var(--surface-color) 0%, transparent 100%);
    z-index: 2;
}

.char-stats {
    position: absolute;
    top: 20px;
    right: 20px;
    z-index: 3;
    background: rgba(0,0,0,0.6);
    backdrop-filter: blur(10px);
    padding: 12px;
    border-radius: 12px;
    border: 1px solid rgba(255,255,255,0.1);
    opacity: 0;
    transform: translateX(20px);
    transition: all 0.3s ease;
}

.premium-card:hover .char-stats {
    opacity: 1;
    transform: translateX(0);
}

.stat-row {
    margin-bottom: 8px;
}

.stat-row:last-child {
    margin-bottom: 0;
}

.stat-name {
    font-size: 10px;
    font-weight: 800;
    color: #fff;
    text-transform: uppercase;
    display: block;
    margin-bottom: 4px;
}

.stat-bar {
    width: 80px;
    height: 6px;
    background: rgba(255,255,255,0.2);
    border-radius: 10px;
    overflow: hidden;
}

.stat-fill {
    height: 100%;
    background: var(--accent-color);
    border-radius: 10px;
}

.char-info {
    padding: 20px;
    z-index: 3;
    background: var(--surface-color);
    position: relative;
    text-align: center;
}

.char-anime {
    font-size: 11px;
    font-weight: 800;
    color: var(--accent-color);
    text-transform: uppercase;
    letter-spacing: 2px;
    margin-bottom: 6px;
    display: block;
}

.char-name {
    font-family: "Unbounded", sans-serif;
    font-size: 20px;
    font-weight: 900;
    color: #fff;
    margin-bottom: 8px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.char-archetype {
    font-size: 13px;
    color: var(--text-secondary);
    font-weight: 700;
    margin-bottom: 20px;
}

.btn-analyze-char {
    width: 100%;
    background: transparent;
    border: 2px solid var(--accent-color);
    color: var(--accent-color);
    padding: 12px;
    border-radius: 12px;
    font-weight: 900;
    font-size: 14px;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.3s ease;
}

.btn-analyze-char:hover {
    background: var(--accent-color);
    color: #000;
    box-shadow: 0 0 15px var(--accent-glow);
}

.filter-chips {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 20px;
    justify-content: center;
}

.filter-chip {
    background: var(--surface-color);
    border: 2px solid var(--border-color);
    color: var(--text-secondary);
    padding: 8px 16px;
    border-radius: 50px;
    font-weight: 800;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.filter-chip:hover {
    border-color: var(--text-primary);
    color: var(--text-primary);
}

.filter-chip.active {
    background: var(--accent-color);
    border-color: var(--accent-color);
    color: #000;
}
`;
    fs.writeFileSync('style.css', cleanText + newCSS);
    console.log("Fixed successfully!");
} else {
    console.log("Could not find insertion point.");
}
