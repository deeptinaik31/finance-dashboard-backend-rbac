import { execSync } from "child_process";
try {
  const result = execSync("npx tsc --noEmit 2>&1");
  console.log("SUCCESS:", result.toString());
} catch(e) {
  require("fs").writeFileSync("tsc-out.txt", e.stdout ? e.stdout.toString() : e.message);
}
