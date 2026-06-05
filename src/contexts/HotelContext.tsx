import { createContext, useContext, useState, ReactNode } from "react";

interface HotelContextType {
  acceptsPets: boolean;
  petPolicyDocUrl: string | null;
  togglePets: (val: boolean) => void;
  setPetPolicyDoc: (url: string) => void;
  dianInvoiceFormatUrl: string | null;
  setDianInvoiceFormatUrl: (url: string | null) => void;
}

const HotelContext = createContext<HotelContextType | null>(null);

export function HotelProvider({ children }: { children: ReactNode }) {
  const [acceptsPets, setAcceptsPets] = useState(false);
  const [petPolicyDocUrl, setPetPolicyDocUrl] = useState<string | null>(null);
  const [dianInvoiceFormatUrl, setDianInvoiceFormatUrl] = useState<string | null>(null);

  const togglePets = (val: boolean) => {
    setAcceptsPets(val);
  };

  const setPetPolicyDoc = (url: string) => {
    setPetPolicyDocUrl(url);
    if (url) setAcceptsPets(true);
  };

  return (
    <HotelContext.Provider
      value={{
        acceptsPets,
        petPolicyDocUrl,
        togglePets,
        setPetPolicyDoc,
        dianInvoiceFormatUrl,
        setDianInvoiceFormatUrl
      }}
    >
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel(): HotelContextType {
  const context = useContext(HotelContext);
  if (!context) {
    throw new Error("useHotel must be used within a HotelProvider");
  }
  return context;
}
