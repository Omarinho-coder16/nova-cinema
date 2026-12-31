import { resetAndSeed } from "./seed";

resetAndSeed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
