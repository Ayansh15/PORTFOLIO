"""Run the portfolio API on the port used by the Vite proxy."""

import uvicorn


if __name__ == "__main__":
    uvicorn.run("api.main:app", host="127.0.0.1", port=8001)
