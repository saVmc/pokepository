import { createContext, useContext } from "react";

export const AccountContext = createContext({
  user: null,
  ready: false,
  setUser: () => {},
});

export function useAccount() {
  return useContext(AccountContext);
}
