const terminal = new TerminalWindow(
	document.getElementById("TerminalSurface"),
	""
);

const calculator = new Calculator();

terminal.printL("Welcome to the Web Terminal!");
terminal.printL("Type 'help' for a list of commands. \n");


function tokenize(input) {
	const tokens = [];
	if (!(input.includes('"') || input.includes("'"))) {
		return input.split(" ").filter(token => token.length > 0);
	}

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
				"eval": { usage: "expression", description: "evaluates the expression and returns the result" },
				"date": { usage: "", description: "prints the current date and time" },
				"history": { usage: "[limit]", description: "prints the history of executed commands, up to the optional limit" },
			}

			if (args.length > 0) {
				if (args[0] in commands) {
					terminal.printL("");
					terminal.printL(`Usage: ${args[0]} ${commands[args[0]].usage}`);
					terminal.printL(`Description: ${commands[args[0]].description}`);
					terminal.printL("");
				} else {
					terminal.printL(`Unknown command: ${args[0]}`);
				}
				break;
			}

			terminal.printL("\nAvailable commands:");
			for (const key in commands) {
				terminal.printL(`    ${key} ${commands[key].usage} : ${commands[key].description}`)
			}

			terminal.printL("");
			break;
		}
		case "clear": {
			terminal.clearScreen();
			break;
		}
		case "calc":
		case "eval":
		case "evaluate": {
			if (args.length < 1) {
				terminal.printL("This command requires at least one argument");
				break;
			}
			const ans = calculator.evaluateExpression(args.join(" "));
			terminal.printL(ans.format());
			break;
		}
		case "date": {
			const now = new Date();
			terminal.printL(now.toString());
			break;
		}
		case "history": {
			if (args.length > 0) {
				let i = 0;
				terminal.history.slice(1).forEach(command => {
					i += 1
					if (i > args[0]) {
						return;
					}
					terminal.printL(command)
				});
			} else {
				// Slice excludes the current command
				terminal.history.slice(1).forEach(command => {
					terminal.printL(command)
				});
			}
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
