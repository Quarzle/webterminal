function findWord(word) {
	fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
		.then(response => {
			if (!response.ok) {
				throw new Error("Word not found");
			}
			return response.json();
		})
		.then(data => {
			let definition = null;
			for (const meaning of data[0].meanings) {
				for (const def of meaning.definitions) {
					if (def.definition) {
						definition = def.definition;
						break;
					}
				}
				if (definition) break;
			}
			if (!definition) {
				throw new Error("No definition found for this word");
			}

			let phonetic = null;
			for (const ps of data[0].phonetics) {
				if (ps.text && !phonetic) {
					phonetic = ps.text;
					break;
				}
			}
			if (!phonetic) {
				phonetic = "Could not find phonetic spelling for this word"
			}
			terminal.deleteLine(-1);
			terminal.printL(`\ndefinition: ${definition}`);
			terminal.printL(`phonetic spelling: ${phonetic}`);
		}).catch(e => {
			terminal.printL(e.message);
		});
}


function findCatFact() {
	const pre = "Did you know: ";
	fetch(`https://catfact.ninja/fact?max_length=${terminal.getSize().width - pre.length}`)
		.then(response => {
			if (!response.ok) {
				throw new Error("Couldn't get a fact :(");
			}
			return response.json();
		})
		.then(data => {
			const fact = data.fact;
			if (fact == undefined) {
				throw new Error("No fact could fit")
			}
			terminal.deleteLine(-1);
			terminal.printL(`\n${pre}${fact}`);
		}).catch(e => {
			terminal.printL(e.message);
		});
}