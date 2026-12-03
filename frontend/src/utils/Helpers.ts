export const fixArtistName = (name: string): string => name && name.replace(/ \([0-9]+\)/, "")
