import fs from "fs";

const text = fs.readFileSync("sections.txt", "utf8");
console.log(text);
