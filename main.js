const terminal = new TerminalWindow(
	document.getElementById("TerminalSurface"),
	""
);

const calculator = new Calculator();

terminal.printL("Welcome to the Web Terminal!");
terminal.printL("Type 'help' for a list of commands. \n");


function tokenize(input) {
	const tokens = [];
	const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;

	for (const match of input.matchAll(pattern)) {
		tokens.push(match[1] ?? match[2] ?? match[3]);
	}

	return tokens;
}


terminal.onCommand = command => {
	const [name = "", ...args] = tokenize(command);

	switch (name) {
		case "help": {
			const commands = {
				"help": { usage: "", description: "provides a list of commands and how to use them" },
				"clear": { usage: "", description: "clears the terminal" },
				"eval": { usage: "'<expression>'", description: "evaluates the expression and returns the result" },
			}

			terminal.printL("Available commands:");
			for (const key in commands) {
				terminal.printL(`    ${key} ${commands[key].usage} : ${commands[key].description}`)
			}
			break;
		}
		case "clear": {
			terminal.clearScreen();
			break;
		}
		case "eval":
		case "evaluate": {
			if (args.length != 1) {
				terminal.printL("This command requires exactly 1 argument");
				break;
			}
			const ans = calculator.evaluateExpression(args[0]);
			terminal.printL(ans.format());
			break;
		}
		default: {
			if (name !== "") {
				terminal.printL(`Unknown command: ${name}`);
			}
		}
	}
};


document.addEventListener("keydown", e => {
	if (e.key === "Enter") {
		e.preventDefault();

		const command = terminal.input;
		terminal.text += terminal.prompt + command + "\n";

		if (command.trim()) {
			terminal.history.push(command);
		}

		terminal.input = "";
		terminal.inputCursor = 0;
		terminal.historyIndex = terminal.history.length;

		terminal.onCommand?.(command.trim());
		terminal.updateDisplay();
		return;
	}

	if (e.key === "Backspace") {
		e.preventDefault();
		if (terminal.inputCursor > 0) {
			terminal.input =
				terminal.input.slice(0, terminal.inputCursor - 1) +
				terminal.input.slice(terminal.inputCursor);
			terminal.inputCursor--;
		}
	} else if (e.key === "Delete") {
		e.preventDefault();
		terminal.input =
			terminal.input.slice(0, terminal.inputCursor) +
			terminal.input.slice(terminal.inputCursor + 1);
	} else if (e.key === "ArrowLeft") {
		e.preventDefault();
		terminal.inputCursor = Math.max(0, terminal.inputCursor - 1);
	} else if (e.key === "ArrowRight") {
		e.preventDefault();
		terminal.inputCursor = Math.min(
			terminal.input.length,
			terminal.inputCursor + 1
		);
	} else if (e.key === "ArrowUp") {
		e.preventDefault();
		if (terminal.historyIndex > 0) {
			terminal.historyIndex--;
			terminal.input = terminal.history[terminal.historyIndex];
			terminal.inputCursor = terminal.input.length;
		}
	} else if (e.key === "ArrowDown") {
		e.preventDefault();
		if (terminal.historyIndex < terminal.history.length) {
			terminal.historyIndex++;
			terminal.input =
				terminal.historyIndex === terminal.history.length
					? ""
					: terminal.history[terminal.historyIndex];
			terminal.inputCursor = terminal.input.length;
		}
	} else if (
		e.key.length === 1 &&
		!e.ctrlKey &&
		!e.metaKey &&
		!e.altKey
	) {
		e.preventDefault();
		terminal.input =
			terminal.input.slice(0, terminal.inputCursor) +
			e.key +
			terminal.input.slice(terminal.inputCursor);
		terminal.inputCursor++;
	}

	terminal.updateDisplay();
});

setInterval(() => {
	terminal.cursorVisible = !terminal.cursorVisible;
	terminal.updateDisplay();
}, 500);
