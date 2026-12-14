(function() {
  let showMinimap = true;
  let showFullMap = false;
  let sprintToggled = false;
  let wPressed = false;
  let savedWaypoints = [];

  const hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:999999;font-family:monospace,sans-serif;color:#fff;user-select:none;transform:translateZ(0);';
  document.body.appendChild(hud);

  const sprintHud = document.createElement('div');
  sprintHud.style.cssText = 'position:absolute;bottom:10px;left:10px;background:rgba(15,15,20,0.72);padding:5px 10px;border-radius:4px;border:1px solid rgba(255,255,255,0.2);font-size:12px;font-weight:bold;';
  hud.appendChild(sprintHud);

  const minimap = document.createElement('div');
  minimap.style.cssText = 'position:absolute;top:12px;right:12px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(20,32,26,0.8) 0%,rgba(10,15,12,0.94) 100%);border:2px solid rgba(255,255,255,0.35);display:flex;align-items:center;justify-content:center;overflow:hidden;';
  minimap.innerHTML = '<div style="position:absolute;top:3px;font-size:10px;color:#ff5252;font-weight:bold;">N</div><div style="width:100%;height:1px;background:rgba(255,255,255,0.12);position:absolute;"></div><div style="height:100%;width:1px;background:rgba(255,255,255,0.12);position:absolute;"></div><div style="width:6px;height:6px;background:#00e676;border-radius:50%;box-shadow:0 0 6px #00e676;"></div>';
  hud.appendChild(minimap);

  const fullmap = document.createElement('div');
  fullmap.style.cssText = 'display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:380px;height:320px;background:rgba(15,18,22,0.95);border:2px solid #555;border-radius:8px;padding:12px;pointer-events:auto;z-index:999998;';
  fullmap.innerHTML = '<div style="display:flex;justify-content:space-between;border-bottom:1px solid #333;padding-bottom:6px;margin-bottom:8px;font-weight:bold;font-size:13px;"><span>World Map & Waypoints (M)</span><span style="color:#00e676;">[N] Minimap</span></div><div id="map-canvas" style="width:100%;height:200px;background-color:#111714;background-image:linear-gradient(rgba(255,255,255,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.07) 1px,transparent 1px);background-size:20px 20px;border:1px solid #333;position:relative;overflow:hidden;"><div style="position:absolute;top:50%;left:50%;width:8px;height:8px;background:#00e676;border-radius:50%;transform:translate(-50%,-50%);"></div></div><div style="display:flex;gap:4px;margin-top:8px;"><input id="wp-name" type="text" placeholder="Base" style="width:32%;padding:5px;background:#222;border:1px solid #444;color:#fff;border-radius:4px;font-family:monospace;font-size:11px;"><input id="wp-x" type="number" placeholder="X" style="width:22%;padding:5px;background:#222;border:1px solid #444;color:#fff;border-radius:4px;font-family:monospace;font-size:11px;"><input id="wp-z" type="number" placeholder="Z" style="width:22%;padding:5px;background:#222;border:1px solid #444;color:#fff;border-radius:4px;font-family:monospace;font-size:11px;"><button id="wp-add" style="width:24%;background:#00c853;border:none;color:#000;font-weight:bold;border-radius:4px;cursor:pointer;font-family:monospace;font-size:11px;">Plot</button></div><div id="wp-list" style="margin-top:6px;font-size:10px;color:#bbb;"></div>';
  hud.appendChild(fullmap);

  fullmap.querySelector('#wp-add').onclick = () => {
    const name = fullmap.querySelector('#wp-name').value.trim() || 'Pin';
    const x = parseInt(fullmap.querySelector('#wp-x').value, 10);
    const z = parseInt(fullmap.querySelector('#wp-z').value, 10);
    if (isNaN(x) || isNaN(z)) return;
    savedWaypoints.push({ name, x, z });
    const canvas = fullmap.querySelector('#map-canvas');
    const list = fullmap.querySelector('#wp-list');
    canvas.querySelectorAll('.wp-pin').forEach(el => el.remove());
    list.innerHTML = savedWaypoints.map(w => `${w.name}: (${w.x}, ${w.z})`).join(' | ');
    savedWaypoints.forEach(wp => {
      const pin = document.createElement('div');
      pin.className = 'wp-pin';
      const px = Math.max(8, Math.min(365, 190 + (wp.x / 25)));
      const pz = Math.max(8, Math.min(185, 100 + (wp.z / 25)));
      pin.style.cssText = `position:absolute;left:${px}px;top:${pz}px;transform:translate(-50%,-50%);color:#ff5252;font-size:10px;font-weight:bold;`;
      pin.textContent = `📍${wp.name}`;
      canvas.appendChild(pin);
    });
  };

  function setGameSprint(active) {
    const target = document.querySelector('canvas') || document.body;
    target.dispatchEvent(new KeyboardEvent(active ? 'keydown' : 'keyup', { key: 'Control', code: 'ControlLeft', keyCode: 17, which: 17, bubbles: true }));
  }

  window.addEventListener('keydown', e => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    if (e.code === 'KeyN') { showMinimap = !showMinimap; minimap.style.display = showMinimap ? 'flex' : 'none'; }
    if (e.code === 'KeyM') { showFullMap = !showFullMap; fullmap.style.display = showFullMap ? 'block' : 'none'; if (showFullMap && document.pointerLockElement) document.exitPointerLock(); }
    if (e.code === 'KeyI') { sprintToggled = !sprintToggled; setGameSprint(sprintToggled && wPressed); }
    if (e.code === 'KeyW') { wPressed = true; if (sprintToggled) setGameSprint(true); }
  }, { passive: true });

  window.addEventListener('keyup', e => {
    if (e.code === 'KeyW') { wPressed = false; if (sprintToggled) setGameSprint(false); }
  }, { passive: true });

  setInterval(() => {
    sprintHud.textContent = sprintToggled ? '[Sprinting (Toggled - I)]' : '[Sprint: Vanilla (Press I)]';
    sprintHud.style.color = sprintToggled ? '#00e676' : '#ccc';
  }, 200);
})();
