
const http = require("http");
const { execFile } = require("child_process");
const path = require("path");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, OPTIONS"
    );
    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type"
    );

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }

    if (req.method !== "POST" ||
        req.url !== "/calculate") {
        res.writeHead(404);
        return res.end("Not found");
    }

    let body = "";

    req.on("data", chunk => {
        body += chunk;

        if (body.length > 10000) {
            req.destroy();
        }
    });

    req.on("end", () => {
        try {
            const data = JSON.parse(body);
            const args = data.args;

            if (!Array.isArray(args) ||
                args.length < 2 ||
                args.length > 4 ||
                !args.every(x =>
                    Number.isSafeInteger(x) && x >= 0
                )) {
                throw new Error("Invalid arguments");
            }

            execFile(
                path.join(__dirname, "bitwise"),
                args.map(String),
                (error, stdout) => {

                    if (error) {
                        res.writeHead(400, {
                            "Content-Type": "application/json"
                        });

                        return res.end(JSON.stringify({
                            error: "C calculation failed"
                        }));
                    }

                    res.writeHead(200, {
                        "Content-Type": "application/json"
                    });

                    res.end(JSON.stringify({
                        result: stdout.trim()
                    }));
                }
            );

        } catch (error) {
            res.writeHead(400, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                error: "Invalid request"
            }));
        }
    });
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(
        `BITWISE SCANNER running on port ${PORT}`
    );
});

