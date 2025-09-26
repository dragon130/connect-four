import { useState, useLayoutEffect } from "react";

type Player = "R" | "B" | null;
type Board = Player[][];

const initialBoard: Board = Array.from({ length: 6 }, () =>
	Array(7).fill(null)
);

const GREEN_THEME = "#48a34c";
const PURPLE_THEME = "#a943ba";

const Board = () => {
	const theme = localStorage.getItem("theme");
	const [currentTheme, setCurrentTheme] = useState<string>(GREEN_THEME);
	const [board, setBoard] = useState<Board>(initialBoard);
	const [currentPlayer, setCurrentPlayer] = useState<"R" | "B">("R");
	const [winner, setWinner] = useState<"R" | "B" | "Draw" | null>(null);

	useLayoutEffect(() => {
		if (theme) {
			setCurrentTheme(theme);
		}
	}, [theme]);

	const handleChangeTheme = () => {
		const selectedTheme =
			currentTheme === PURPLE_THEME ? GREEN_THEME : PURPLE_THEME;
		setCurrentTheme(selectedTheme);
		localStorage.setItem("theme", selectedTheme);
	};

	const handleRenderCell = (cell: string | null) => {
		if (cell === "R") {
			return <div className="w-10 h-10 bg-red-500 rounded-full" />;
		}

		if (cell === "B") {
			return <div className="w-10 h-10 bg-black rounded-full" />;
		}

		return <div className="w-10 h-10 bg-[#d9d9d9] rounded-lg" />;
	};

	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-blue-50 text-center p-4">
			<h1 className="text-4xl font-bold mb-4">Connect Four</h1>
			<div className="text-md">{!winner ? "Current Player" : "Winner is"}</div>
			<div className="text-md mb-4">
				{!winner && (
					<>
						{currentPlayer === "R" ? (
							<div className="w-10 h-10 bg-red-500 rounded-full" />
						) : (
							<div className="w-10 h-10 bg-black rounded-full" />
						)}
					</>
				)}

				{winner && (
					<>
						{winner === "R" ? (
							<div className="w-10 h-10 bg-red-500 rounded-full" />
						) : (
							<div className="w-10 h-10 bg-black rounded-full" />
						)}
					</>
				)}
			</div>

			<div
				className={`grid grid-cols-7 gap-1 p-2 rounded-md shadow-md`}
				style={{ background: currentTheme }}
			>
				{board.map((row, rowIndex) => {
					return (
						<>
							{row.map((cell, colIndex) => (
								<div
									key={`${rowIndex}-${colIndex}`}
									onClick={() => handleColumnClick(colIndex)}
									className=" flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
								>
									{handleRenderCell(cell)}
								</div>
							))}
						</>
					);
				})}
			</div>
			<div className="flex gap-2 mt-6">
				<button
					onClick={() => {
						setBoard(initialBoard);
						setWinner(null);
						setCurrentPlayer("R");
					}}
					className={`text-white px-4 py-2 rounded`}
					style={{ background: currentTheme }}
				>
					Restart Board
				</button>

				<button
					onClick={handleChangeTheme}
					className={`text-white px-4 py-2 rounded`}
					style={{ background: currentTheme }}
				>
					Change Theme
				</button>
			</div>
		</div>
	);

	function handleColumnClick(colIndex: number) {
		if (winner) return; // don't allow moves after game ends

		// Copy board
		const newBoard = [...board.map((row) => [...row])];

		// Find first empty cell in column from bottom up
		for (let row = 5; row >= 0; row--) {
			if (!newBoard[row][colIndex]) {
				newBoard[row][colIndex] = currentPlayer;
				setBoard(newBoard);

				const result = checkWinner(newBoard);
				if (result) setWinner(result);
				else setCurrentPlayer(currentPlayer === "R" ? "B" : "R");

				return;
			}
		}
	}

	function checkWinner(board: Board): "R" | "B" | "Draw" | null {
		const directions = [
			[0, 1],
			[1, 0],
			[1, 1],
			[1, -1],
		];

		for (let row = 0; row < 6; row++) {
			for (let col = 0; col < 7; col++) {
				const player = board[row][col];
				if (!player) continue;

				for (const [dx, dy] of directions) {
					let count = 1;
					for (let i = 1; i < 4; i++) {
						const r = row + dx * i;
						const c = col + dy * i;
						if (r < 0 || r >= 6 || c < 0 || c >= 7 || board[r][c] !== player)
							break;
						count++;
					}
					if (count === 4) return player;
				}
			}
		}

		if (board.every((row) => row.every((cell) => cell))) return "Draw";

		return null;
	}
};

export default Board;
