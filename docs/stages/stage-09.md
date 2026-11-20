> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.

# Stage 9. Quiz duel

| **Item** | **Detail** |
| --- | --- |
| **Goal** | A Tic-Tac-Toe game where the student claims a square by answering a question correctly, against an AI that plays minimax. |
| **Depends on** | Stage 7 (needs questions for a topic) |
| **Endpoints** | POST /courses/:id/ai/quiz-duel/start POST /courses/:id/ai/quiz-duel/answer |

**Start**

- Request { topic_id }. Response { game_id, board (9 strings), status, question: { id, question_text, options[4] }, instructions }.

- Preconditions: the topic has generated questions, each with four options. If there are none, show a link to Practice generation. The game can also stop later with an error when questions run out; show "No more questions" and end the game screen gracefully.

**Play**

- Board indexes 0 to 8 (row by row). "X" is the student, "O" is the AI, empty string is free.

- Turn: the student chooses a free square, picks an option for the current question, then submits. Do not allow submitting without both.

- Request { game_id, question_id (the current question), selected_option_id, position (0 to 8) }.

- Response: { game_id, board, is_correct, correct_option (text, only when correct), explanation, ai_algorithm, ai_move (index or null), status, winner, next_question }.

- Correct: the square becomes X, then the AI moves and the board shows O at ai_move. Wrong: the square stays free, the AI still moves, and the explanation is shown. Wrong answers do not lock squares.

- When status is completed, winner tells the result: student, ai or draw. Show a result screen with the final board and "Play again".

- Show the AI algorithm label ("Minimax with Alpha-Beta Pruning") in a small info tooltip; it is part of the project demonstration.

- The AI plays optimally (minimax), so keep the UI copy honest: do not promise the student an easy win.

- Errors that arrive as 503: occupied square, not the current question, finished game. Prevent them in the UI (disable occupied squares, always send the question from the latest response).

- There is no endpoint to list or resume games; keep the state in memory.

**Acceptance criteria**

- Play a game to the end for each result type; the board and winner always match the server response.

- A wrong answer does not take a square; refreshing mid-game returns to the start screen without a crash.
