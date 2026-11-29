
"use client";
import React from "react";
import store, { persistor } from "../redux/store";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

const ReduxProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <Provider store={store}>
      {/* loading={children}: don't block SSR/first paint on localStorage rehydration */}
      <PersistGate persistor={persistor} loading={children}>
        <>{children}</>
      </PersistGate>
    </Provider>
  );
};

export default ReduxProvider;

