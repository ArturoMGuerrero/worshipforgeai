import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#71861f",
      contrastText: "#ffffff",
    },
    background: {
      default: "#f4f3ef",
      paper: "#fbfaf7",
    },
    text: {
      primary: "#20201d",
      secondary: "#75746d",
    },
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    h1: {
      fontFamily: '"Manrope", sans-serif',
    },
    h2: {
      fontFamily: '"Manrope", sans-serif',
    },
    h3: {
      fontFamily: '"Manrope", sans-serif',
    },
  },
  shape: {
    borderRadius: 8,
  },
});
