class TerminalWindow {
	constructor(terminalElement, initialText = "") {
		this.text = initialText;
		this.surface = terminalElement;
		this.cursor = { x: 0, y: 0 };
		this.syncCursor();

		this.prompt = "=> ";
		this.input = "";
		this.inputCursor = 0;
		this.history = [];
		this.historyIndex = 0;
		this.cursorVisible = true;
	}

	// Places the cursor at the end of the text
	syncCursor() {
		const lines = this.text.split("\n");
		this.cursor.y = lines.length - 1;
		this.cursor.x = lines[lines.length - 1].length;
	}

	print(text) {
		this.text += text;
	}

	printL(text) {
		this.print(text + "\n");
	}

	getSize() {
		const style = getComputedStyle(this.surface);
		const screenWidth = this.surface.clientWidth - (parseFloat(style.paddingLeft) + parseFloat(style.paddingRight));
		const screenHeight = this.surface.clientHeight - (parseFloat(style.paddingTop) + parseFloat(style.paddingBottom));

		const canvas = document.createElement("canvas");
		const ctx = canvas.getContext("2d");
		ctx.font = style.font;

		const charWidth = ctx.measureText("n").width;
		const charHeight = parseFloat(style.lineHeight);

		return {
			width: Math.floor(screenWidth / charWidth),
			height: Math.floor(screenHeight / charHeight)
		};
	}

	// Inserts text at (x, y) without moving the cursor
	insertText(text, x, y) {
		const { width } = this.getSize();
		x = Math.min(x, Math.max(0, width - text.length));
		if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) {
			throw new RangeError(`insertText: invalid position x=${x}, y=${y}`);
		}
		const lines = this.text.split("\n");
		while (lines.length <= y) {
			lines.push("");
		}
		const line = lines[y].padEnd(x, " ");
		lines[y] = line.slice(0, x) + text + line.slice(x);
		this.text = lines.join("\n");
	}

	// Draws text over the displayed screen at (x, y), replacing the character there
	overlayText(text, x, y) {
		if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) {
			throw new RangeError(`overlayText: invalid position x=${x}, y=${y}`);
		}
		const lines = this.text.split("\n");
		while (lines.length <= y) {
			lines.push("");
		}
		const line = lines[y].padEnd(x + text.length, " ");
		lines[y] = line.slice(0, x) + text + line.slice(x + text.length);
		this.surface.textContent = lines.join("\n");
	}

	deleteLine(index) {
		const lines = this.text.split("\n");
		if (index == -1) {
			this.text = lines.slice(0, -2).join("\n");
			return;
		}
		if (index < lines.length) {
			this.text = lines.splice(index, 1);
		}
	}

	delete(x, y) {
		if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) {
			throw new RangeError(`overlayText: invalid deletion position x=${x}, y=${y}`);
		}
		const lines = this.text.split("\n");
		if (lines.length <= y) {
			return;
		}
		const line = lines[y];
		lines[y] = line.slice(0, x-1) + line.slice(x);
		this.text = lines.join("\n");
	}

	clearScreen() {
		this.text = "";
		this.syncCursor();
		this.updateDisplay(false);
	}

	updateDisplay(moveToNewPosition = true) {
		const beforeCursor = this.input.slice(0, this.inputCursor);
		const afterCursor = this.input.slice(this.inputCursor);
		
		if (this.cursorVisible) {
			this.surface.textContent =  this.text + this.prompt + beforeCursor + "█" + afterCursor.slice(1);
		} else {
			this.surface.textContent =  this.text + this.prompt + beforeCursor + afterCursor;
		}
		
		if (moveToNewPosition) {
			this.surface.scrollTop = this.surface.scrollHeight;
		}
	}
}
