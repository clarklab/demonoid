// Input handler - keyboard + touch
const keys = {};
const justPressed = {};
const justReleased = {};

export function init(canvas) {
    window.addEventListener('keydown', (e) => {
        if (!keys[e.code]) {
            justPressed[e.code] = true;
        }
        keys[e.code] = true;
        // Prevent scrolling with game keys
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
            e.preventDefault();
        }
    });

    window.addEventListener('keyup', (e) => {
        keys[e.code] = false;
        justReleased[e.code] = true;
    });

    // Touch controls state
    initTouchControls(canvas);
}

// Virtual button states from touch
const touchButtons = {
    left: false, right: false, up: false, down: false,
    action: false, jump: false, interact: false, help: false
};

// Track single-frame "just pressed" for touch (mirrors justPressed for keyboard)
const touchJustPressed = {
    left: false, right: false, up: false, down: false,
    action: false, jump: false, interact: false, help: false
};

let touchActive = false;

function initTouchControls(canvas) {
    const touches = {};

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        touchActive = true;
        // Snapshot state before processing new touches
        const prevState = {};
        for (const k in touchButtons) prevState[k] = touchButtons[k];

        for (const t of e.changedTouches) {
            touches[t.identifier] = { x: t.clientX, y: t.clientY };
            handleTouchZone(t.clientX, t.clientY, true, canvas);
        }

        // Detect newly pressed buttons and mark as just pressed
        for (const k in touchButtons) {
            if (touchButtons[k] && !prevState[k]) {
                touchJustPressed[k] = true;
            }
        }
    });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        // Reset all touch buttons first
        Object.keys(touchButtons).forEach(k => touchButtons[k] = false);
        for (const t of e.touches) {
            handleTouchZone(t.clientX, t.clientY, true, canvas);
        }
    });

    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
            delete touches[t.identifier];
        }
        if (e.touches.length === 0) {
            Object.keys(touchButtons).forEach(k => touchButtons[k] = false);
        } else {
            Object.keys(touchButtons).forEach(k => touchButtons[k] = false);
            for (const t of e.touches) {
                handleTouchZone(t.clientX, t.clientY, true, canvas);
            }
        }
    });
}

function handleTouchZone(x, y, pressed, canvas) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const relX = x / w;
    const relY = y / h;

    // Help button zone - top-right corner (small ? button)
    if (relX > 0.88 && relY < 0.08) {
        touchButtons.help = pressed;
        return; // Don't trigger other actions
    }

    // Left side = D-pad
    if (relX < 0.4) {
        if (relY < 0.4) touchButtons.up = pressed;
        else if (relY > 0.7) touchButtons.down = pressed;
        if (relX < 0.15) touchButtons.left = pressed;
        else if (relX > 0.25) touchButtons.right = pressed;
    }
    // Center tap = interact (for menus, dialogue, etc.)
    else if (relX <= 0.6) {
        touchButtons.interact = pressed;
    }
    // Right side = action buttons
    else {
        if (relY > 0.6) {
            if (relX > 0.85) touchButtons.action = pressed;
            else touchButtons.jump = pressed;
        } else if (relY > 0.3) {
            touchButtons.interact = pressed;
        }
    }
}

export function isDown(action) {
    switch (action) {
        case 'left':
            return keys['ArrowLeft'] || keys['KeyA'] || touchButtons.left;
        case 'right':
            return keys['ArrowRight'] || keys['KeyD'] || touchButtons.right;
        case 'up':
            return keys['ArrowUp'] || keys['KeyW'] || touchButtons.up;
        case 'down':
            return keys['ArrowDown'] || keys['KeyS'] || touchButtons.down;
        case 'action':
            return keys['KeyJ'] || keys['KeyZ'] || touchButtons.action;
        case 'attack':
            return keys['KeyK'] || keys['KeyX'] || touchButtons.interact;
        case 'jump':
            return keys['Space'] || touchButtons.jump;
        case 'interact':
            return keys['KeyE'] || keys['Enter'] || touchButtons.interact;
        case 'inventory':
            return keys['KeyI'] || keys['Tab'];
        case 'escape':
            return keys['Escape'];
        default:
            return false;
    }
}

export function wasPressed(action) {
    switch (action) {
        case 'left': return justPressed['ArrowLeft'] || justPressed['KeyA'] || touchJustPressed.left;
        case 'right': return justPressed['ArrowRight'] || justPressed['KeyD'] || touchJustPressed.right;
        case 'up': return justPressed['ArrowUp'] || justPressed['KeyW'] || touchJustPressed.up;
        case 'down': return justPressed['ArrowDown'] || justPressed['KeyS'] || touchJustPressed.down;
        case 'action': return justPressed['KeyJ'] || justPressed['KeyZ'] || touchJustPressed.action;
        case 'attack': return justPressed['KeyK'] || justPressed['KeyX'] || touchJustPressed.interact;
        case 'jump': return justPressed['Space'] || touchJustPressed.jump;
        case 'interact': return justPressed['KeyE'] || justPressed['Enter'] || touchJustPressed.interact;
        case 'inventory': return justPressed['KeyI'] || justPressed['Tab'];
        case 'escape': return justPressed['Escape'];
        case 'help': return justPressed['KeyH'] || touchJustPressed.help;
        case '1': return justPressed['Digit1'];
        case '2': return justPressed['Digit2'];
        case '3': return justPressed['Digit3'];
        case '4': return justPressed['Digit4'];
        default: return false;
    }
}

export function clearFrame() {
    Object.keys(justPressed).forEach(k => delete justPressed[k]);
    Object.keys(justReleased).forEach(k => delete justReleased[k]);
    // Clear touch just-pressed flags each frame
    for (const k in touchJustPressed) touchJustPressed[k] = false;
}

export function isTouchActive() {
    return touchActive;
}
