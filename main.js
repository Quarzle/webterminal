
const terminal = new TerminalWindow(document.getElementById("TerminalSurface"), document.getElementById("TerminalSurface").textContent);

terminal.printL("Welcome to the Web Terminal!");
terminal.printL("Type 'help' for a list of commands.");
terminal.insertText("=> ", 0, 4);
terminal.updateDisplay();
terminal.syncCursor();

let tickCounter = 0;

setInterval(() => {
	// terminal.clearScreen();
	tickCounter += 1;
	let cursorBlinking = (Math.sin(tickCounter/10) >= 0) ? true : false;
	// terminal.printL("1");
	terminal.updateDisplay();
	

	if (cursorBlinking) {
		terminal.overlayText("█", terminal.cursor.x, terminal.cursor.y);
	}

}, 16);

document.addEventListener("keypress", e => {
	if (e.key == "Enter") {
		terminal.clearScreen();
		return;
	}

	terminal.insertText(e.key, terminal.cursor.x, terminal.cursor.y);
	terminal.cursor.x += 1;
})

document.addEventListener("keydown", e => { 
	if (e.key == "ArrowLeft") {
		terminal.cursor.x -= 1;
		tickCounter = 0;
	}
	if (e.key == "ArrowRight") {
		terminal.cursor.x += 1;
		tickCounter = 0;
	}
	if (e.key == "ArrowUp") {
		terminal.cursor.y -= 1;
		tickCounter = 0;
	}
	if (e.key == "ArrowDown") {
		terminal.cursor.y += 1;
		tickCounter = 0;
	}

	if (e.key == "Backspace") {
		terminal.delete(terminal.cursor.x, terminal.cursor.y);
		terminal.cursor.x -= 1;
		tickCounter = 0;
	}
})