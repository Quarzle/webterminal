class Calculator {
	constructor() {
		this.ans = new Complex(0, 0);
		this.vars = new Map();
	}

	evaluateAST(node, vars, ans) {
		switch (node.type) {
			case "Number":
				return typeof node.value === "number" ? new Complex(node.value, 0) : node.value;
			case "Ans":
				return ans;
			case "Variable": {
				const value = vars.get(node.name);
				if (value === undefined) {
					throw new Error(`Unknown variable: ${node.name}`);
				}
				return value;
			}

			case "Binary": {
				const left = this.evaluateAST(node.left, vars, ans);
				const right = this.evaluateAST(node.right, vars, ans);

				switch (node.op) {
					case "ADD": return left.add(right);
					case "SUB": return left.sub(right);
					case "MUL": return left.mul(right);
					case "DIV": return left.div(right);
					case "POW": return left.pow(right);
					default: throw new Error(`Unknown binary operator: ${node.op}`);
				}
			}

			case "Unary": {
				const value = this.evaluateAST(node.value, vars, ans);

				switch (node.op) {
					case "NEG": return value.neg();
					case "SQRT": return value.pow(new Complex(0.5, 0));
					case "LN": return value.ln();
					case "SIN": return value.sin();
					case "COS": return value.cos();
					case "TAN": return value.tan();
					case "ASIN": return value.asin();
					case "ACOS": return value.acos();
					case "ATAN": return value.atan();
					case "ABS": return new Complex(value.abs(), 0);
					case "RE": return new Complex(value.real, 0);
					case "IM": return new Complex(value.imaginary, 0);
					case "CIS": return new Complex(Math.cos(value.real), Math.sin(value.real));

					default: throw new Error(`Unknown unary operator: ${node.op}`);
				}
			}

			default:
				throw new Error(`Unknown AST node type: ${node.type}`);
		}
	}

	evaluateExpression(text, vars = this.vars, ans = this.ans) {
		const parser = new Parser(new Lexer(text));
		const ast = parser.parse();
		this.ans = this.evaluateAST(ast, vars, ans);
		return this.ans;
	}
	
	setVariable(varName, value) {
		this.vars.set(varName, value);
	}
}

class Complex {
	constructor(real, imaginary) {
		this.real = real;
		this.imaginary = imaginary
	}

	add(number) {
		return new Complex(this.real + number.real, this.imaginary + number.imaginary);
	}

	sub(number) {
		return new Complex(this.real - number.real, this.imaginary - number.imaginary);
	}

	mul(number) {
		return new Complex(
			this.real * number.real - this.imaginary * number.imaginary,
			this.real * number.imaginary + this.imaginary * number.real
		);
	}

	div(number) {
		const denominator = number.real * number.real + number.imaginary * number.imaginary;

		if (denominator === 0) {
			throw new Error("Division by zero");
		}

		return new Complex(
			(this.real * number.real + this.imaginary * number.imaginary) / denominator,
			(this.imaginary * number.real - this.real * number.imaginary) / denominator
		)
	}
	
	ln() {
		const real = this.real === 0 ? 0 : this.real;
		const imaginary = this.imaginary === 0 ? 0 : this.imaginary;

		return new Complex(
			Math.log(Math.hypot(real, imaginary)),
			Math.atan2(imaginary, real)
		);
	}


	exp() {
		const scale = Math.exp(this.real);

		return new Complex(scale * Math.cos(this.imaginary), scale * Math.sin(this.imaginary))
	}

	pow(exponent) {
		if (this.real == 0 && this.imaginary == 0) {
			if (exponent.imaginary == 0 && exponent.real > 0) {
				return new Complex(0, 0);
			}

			if (exponent.real == 0 && exponent.imaginary == 0) {
				return new Complex(1, 0);
			}

			throw new Error("Invalid power of zero");
		}
		
		return this.ln().mul(exponent).exp();
	}

	neg() {
		return new Complex(-this.real, -this.imaginary);
	}

	abs() {
		return Math.hypot(this.real, this.imaginary);
	}

	sin() {
		return new Complex(
			Math.sin(this.real) * Math.cosh(this.imaginary),
			Math.cos(this.real) * Math.sinh(this.imaginary)
		);
	}

	cos() {
		return new Complex(
			Math.cos(this.real) * Math.cosh(this.imaginary),
			-Math.sin(this.real) * Math.sinh(this.imaginary)
		);
	}

	tan() {
		return this.sin().div(this.cos());
	}

	asin() {
		const inside_sqrt = (new Complex(1, 0)).sub(this.mul(this)).pow(new Complex(0.5, 0));
		const ln_result = (new Complex(0, 1)).mul(this).add(inside_sqrt).ln();
		return new Complex(ln_result.imaginary, -ln_result.real);
	}

	acos() {
		return (new Complex(Math.PI / 2, 0)).sub(this.asin());
	}

	atan() {
		const iz = (new Complex(0, 1)).mul(this);
		const numerator = (new Complex(1, 0)).add(iz).ln().sub((new Complex(1, 0)).sub(iz).ln());

		return new Complex(numerator.imaginary / 2, -numerator.real / 2);
	}

	format() {
		let real = round(this.real, 12);
		let imaginary = round(this.imaginary, 12);

		real = (Math.abs(real) < 1e-10) ? 0 : real;
		imaginary = (Math.abs(imaginary) < 1e-10) ? 0 : imaginary;

		if (imaginary == 0) {
			return ""+real.toString();
		}

		if (real == 0) {
			if (imaginary == 1) {
				return "i";
			}
			if (imaginary == -1) {
				return "-i";
			}
		}

		if (imaginary < 0) {
			if (imaginary == -1) {
				return real.toString()+" - i";
			} else {
				return real.toString()+" - "+(-imaginary).toString()+"i";
			}
		} else if (imaginary == 1) {
			return real.toString()+" + i";
		} else {
			return real.toString()+" + "+imaginary.toString()+"i";
		}

		function round(value, digits) {
			if (!Number.isFinite(value) || value === 0) return value;

			const places = digits - 1 - Math.floor(Math.log10(Math.abs(value)));
			const factor = 10 ** places;

			return places >= 0 ? Math.round(value * factor) / factor : Math.round(value / (10 ** -places)) * (10 ** -places);
		}
	}
}


class Lexer {
	constructor(input) {
		this.input = input;
		this.index = 0;
	}

	peek() {
		return this.input[this.index] ?? null;
	}

	advance() {
		return this.input[this.index++] ?? null;
	}

	nextToken() {
		while (this.peek() != null && /\s/.test(this.peek())) {
			this.advance();
		}

		const char = this.peek();

		if (char === null) {
			return { type: "EOF" };
		}

		if (/[0-9.]/.test(char)) {
			return this.readNumber();
		}

		if (/[a-zA-Z_]/.test(char)) {
			return this.readText();
		}

		this.advance();

		const tokenTypes = {
			"+": "PLUS",
			"-": "MINUS",
			"*": "STAR",
			"/": "SLASH",
			"^": "UP_ARROW",
			"(": "LPAREN",
			")": "RPAREN",
		};

		return tokenTypes[char] ? { type: tokenTypes[char] } : { type: "INVALID", value: char };
	}

	readText() {
		let text = "";

		while (this.peek() !== null && /[a-zA-Z0-9_]/.test(this.peek())) {
			text += this.advance();
		}

		return { type: "TEXT", value: text}
	}

	readNumber() {
		let text = "";
		let decimalSeen = false;

		while (this.peek() !== null) {
			const char = this.peek();
			
			if (/[0-9]/.test(char)) {
				text += this.advance();
			} else if (char === "." && ! decimalSeen) {
				decimalSeen = true;
				text += this.advance();
			} else {
				break;
			}
		}

		const value = Number.parseFloat(text);

		if (Number.isNaN(value)) {
			return { type: "INVALID", value: text };
		}

		return { type: "NUMBER", value };
	}
}


class Parser {
	constructor(lexer) {
		this.lexer = lexer;
		this.currentToken = this.lexer.nextToken();
	}

	advance() {
		this.currentToken = this.lexer.nextToken();
	}

	precedence(token) {
		switch (token.type) {
			case "PLUS":
			case "MINUS":
				return 1;
			case "STAR":
			case "SLASH":
				return 2;
			case "UP_ARROW":
				return 4;
			default:
				return 0;
		}
	}

	parse() {
		const expression = this.parseExpression(0);

		if (this.currentToken.type !== "EOF") {
			throw new Error(`Unexpected token after expression: ${JSON.stringify(this.currentToken)}`);
		}

		return expression;
	}

	parseExpression(precedence = 0) {
		let left = this.parsePrefix();

		while (true) {
			// implicit multiplication (eg. 2x = 2*x)
			const implicitMultiply = ["NUMBER", "TEXT", "LPAREN"].includes(
				this.currentToken.type
			);

			const opPrecedence = implicitMultiply ? 3 : this.precedence(this.currentToken);
			
			if (opPrecedence <= precedence) {
				break;
			}

			let op;

			if (implicitMultiply) {
				op = "MUL";
			} else {
				op = {
					PLUS: "ADD",
					MINUS: "SUB",
					STAR: "MUL",
					SLASH: "DIV",
					UP_ARROW: "POW",
				}[this.currentToken.type];

				this.advance();
			}

			// Power is right associative
			const rightPrecedence = op === "POW" ? opPrecedence - 1 : opPrecedence;

			const right = this.parseExpression(rightPrecedence);

			left = {
				type: "Binary",
				op,
				left,
				right,
			};
		}

		return left;
	}

	parsePrefix() {
		const token = this.currentToken;

		if (token.type === "NUMBER") {
			this.advance();
			return { type: "Number", value: token.value  };
		}

		if (token.type === "TEXT") {
			this.advance();
			const name = token.value.toLowerCase();

			const constants = {
				pi: new Complex(Math.PI, 0),
				e: new Complex(Math.E, 0),
				phi: new Complex((1 + Math.sqrt(5)) / 2, 0),
				i: new Complex(0, 1),
			};

			if (Object.hasOwn(constants, name)) {
				return { type: "Number", value: constants[name] };
			}
			
			if (name === "ans") {
				return { type: "Ans" };
			}

			const functions = new Set([
				"sqrt", "sin", "cos", "tan",
				"asin", "acos", "atan", "abs",
				"re", "im", "cis", "ln",
			]);

			if (functions.has(name)) {
				let argument;

				if (this.currentToken.type === "LPAREN") {
					this.advance();
					argument = this.parseExpression(0);

					if (this.currentToken.type !== "RPAREN") {
						throw new Error("Expected matching closing parenthesis ')'");
					}

					this.advance();
				} else {
					// functions without parenthesis include powers but not addition / multiplication
					// eg. sin x^2 = sin(x^2)
					argument = this.parseExpression(2);
				}

				return {
					type: "Unary",
					op: name.toUpperCase(),
					value: argument,
				};
			}

			return { type: "Variable", name };
		}
		
		if (token.type === "LPAREN") {
			this.advance();
			const expression = this.parseExpression(0);

			if (this.currentToken.type !== "RPAREN") {
				throw new Error("Expected matching closing parenthesis ')'");
			}

			this.advance();
			return expression;
		}

		if (token.type === "MINUS") {
			this.advance();
			return {
				type: "Unary",
				op: "NEG",
				value: this.parseExpression(3),
			};
		}

		if (token.type === "PLUS") {
			this.advance();
			return this.parseExpression(3);
		}

		if (token.type === "INVALID") {
			throw new Error(`Unrecognised character: '${token.value}'`);
		}		

		throw new Error(`Unexpected token: ${JSON.stringify(token)}`);
	}
}
