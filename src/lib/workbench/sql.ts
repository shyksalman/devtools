const clauseStarts = new Set(["SELECT", "FROM", "WHERE", "HAVING", "LIMIT", "OFFSET", "VALUES", "SET", "RETURNING", "UNION", "EXCEPT", "INTERSECT", "JOIN"]);
const joinStarts = new Set(["LEFT", "RIGHT", "INNER", "FULL", "CROSS", "NATURAL", "OUTER"]);
const keywords = new Set([...clauseStarts, ...joinStarts, "AS", "ON", "AND", "OR", "IN", "IS", "NULL", "NOT", "DISTINCT", "GROUP", "ORDER", "BY", "CASE", "WHEN", "THEN", "ELSE", "END", "ASC", "DESC", "INSERT", "INTO", "UPDATE", "DELETE", "WITH", "ALL"]);
const tokenPattern = /\s+|--[^\r\n]*|\/\*[\s\S]*?\*\/|\$(?:[A-Za-z_][A-Za-z_0-9]*)?\$|'(?:''|\\[\s\S]|[^'\\])*'|"(?:""|\\[\s\S]|[^"\\])*"|\x60(?:\x60\x60|[^\x60])*\x60|\[(?:\]\]|[^\]])*\]|[A-Za-z_][A-Za-z_0-9$]*|[^\s]/gy;

export function formatSql(input: string) {
  if (!input.trim()) throw new Error("Enter a SQL statement.");
  const tokens: string[] = [];
  let index = 0;
  while (index < input.length) {
    tokenPattern.lastIndex = index;
    const token = tokenPattern.exec(input)?.[0];
    if (!token) throw new Error("Could not read the SQL at character " + (index + 1) + ".");
    index = tokenPattern.lastIndex;
    if (/^\$(?:[A-Za-z_][A-Za-z_0-9]*)?\$$/.test(token)) {
      const close = input.indexOf(token, index);
      if (close < 0) throw new Error("Close the dollar-quoted string before formatting.");
      tokens.push(token + input.slice(index, close + token.length));
      index = close + token.length;
    } else {
      if (["'", '"', "\x60", "["].includes(token) || (token === "/" && input[index] === "*")) {
        throw new Error("Close the quoted literal, identifier or comment before formatting.");
      }
      tokens.push(token);
    }
  }

  const parts: string[] = [];
  let space = "";
  let depth = 0;
  let previous = "";
  for (const token of tokens) {
    if (/^\s/.test(token)) {
      space += token;
      continue;
    }
    const word = token.toUpperCase();
    const separated = Boolean(space) || previous === ";";
    const clause = clauseStarts.has(word) || joinStarts.has(word) || word === "GROUP" || word === "ORDER";
    const joinContinuation = (word === "JOIN" || word === "OUTER" || joinStarts.has(word)) && joinStarts.has(previous);
    const unionContinuation = word === "SELECT" && (previous === "ALL" || previous === "UNION");
    const followsQualifier = previous === "." || previous === "@" || previous === ":";
    if (parts.length && separated) {
      if (previous === ";" || (depth === 0 && clause && !joinContinuation && !unionContinuation)) parts.push("\n");
      else parts.push(space);
    }
    parts.push(keywords.has(word) && !followsQualifier ? word : token);
    if (token === "(") depth++;
    if (token === ")") depth--;
    if (depth < 0) throw new Error("Check the parentheses in the SQL statement.");
    space = "";
    previous = word;
  }
  if (depth) throw new Error("Check the parentheses in the SQL statement.");
  return parts.join("").trim();
}
