import { createContext, useContext, useState } from "react";

const UrlContext = createContext();

export function UrlProvider({ children }) {
  const [urlServer, setUrlServer] = useState([]);
  const [urlProductImage, setUrlProductImage] = useState([]);

  return (
    <UrlContext.Provider
      value={{ urlServer, setUrlServer, urlProductImage, setUrlProductImage }}
    >
      {children}
    </UrlContext.Provider>
  );
}

export function useurlContext() {
  return useContext(UrlContext);
}
