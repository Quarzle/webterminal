
class TerminalWindow {
	constructor(terminalElement, initialText="") {
		this.text = initialText;
		this.surface = terminalElement
	}

	print(text) {
		text.text+=text
		this.updateDisplay();
	}

	printL(text) {
		this.text += text+"\n";
		this.updateDisplay();
	}

	updateDisplay() {
		this.surface.textContent = this.text;
	}
}


const terminal = new TerminalWindow(document.getElementById("TerminalSurface"), document.getElementById("TerminalSurface").textContent);

document.addEventListener("click", () => {
	terminal.printL("Hi!")
});