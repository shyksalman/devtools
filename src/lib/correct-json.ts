const trailingCommaTokens = /"(?:[^"\\]|\\[\s\S])*"|,(?=[\t\n\r ]*[}\]])/g;

export function correctJsonCommas(input: string): string {
  const withoutFinalCommas = input.replace(/([}\]])(?:[\t\n\r ]*,)+[\t\n\r ]*$/, "$1");

  // Match whole strings first so commas inside values are preserved.
  return withoutFinalCommas.replace(trailingCommaTokens, (token, offset: number) => {
    if (token !== ",") return token;

    let previous = offset - 1;
    while (previous >= 0 && /[\t\n\r ]/.test(withoutFinalCommas[previous])) previous--;

    return previous >= 0 && !"{[,:".includes(withoutFinalCommas[previous]) ? "" : token;
  });
}
