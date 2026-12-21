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
				"help": { usage: "[command]", description: "provides a list of commands and how to use them" },
				"clear": { usage: "", description: "clears the terminal" },
				"prompt": { usage: "<new_prompt>", description: "replaces the prompter with new_prompt (initially => )" },
				"font_size": { usage: "<size>", description: "sets the font size to size pixels" },
				"eval": { usage: "<expression>", description: "evaluates the expression and returns the result" },
				"date": { usage: "", description: "prints the current date and time" },
				"define": { usage: "<word>", description: "searches dictionaryapi.dev for a definition of the word" },
				"cat_fact": { usage: "", description: "searches catfact.ninja for a random cat fact" },
				"random": { usage: "<min> <max>", description: "prints a random int between min and max inclusive" },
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
					terminal.printL(command);
				});
			} else {
				// Slice excludes the current command
				terminal.history.slice(1).forEach(command => {
					terminal.printL(command);
				});
			}
			break;
		}
		case "prompt": {
			if (args.length > 0) {
				terminal.prompt = args.join("");
			} else {
				terminal.print("This command requires an argument");
			}
			break;
		}
		case "font_size": {
			if (args.length > 0) {
				terminal.surface.style.fontSize = args[0]+"px";
				terminal.surface.style.lineHeight = args[0]+"px";
				terminal.updateDisplay();
			} else {
				terminal.print("This command requires an argument");
			}
			break;
		}
		case "random": {
			if (args.length > 1) {
				const number = randInt(Number(args[0]), Number(args[1]));
				terminal.printL(number);
			} else {
				terminal.print("This command requires two arguments");
			}
			break;
		}
		case "define": {
			if (args.length > 0) {
				findWord(args[0]);
				terminal.printL("Searching for word...");
			} else {
				terminal.print("This command requires an argument");
			}
			break;
		}
		case "cat_fact": {
			findCatFact();
			terminal.printL("Searching for a fact...");
			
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
	terminal.updateDisplay(false);
}, 500);


function randInt(min, max) {
	min = Math.ceil(min);
	max = Math.floor(max);
	return Math.floor(Math.random() * (max - min + 1)) + min;
}