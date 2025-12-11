"use client";

import { useState } from "react";
import styles from "./SearchForm.module.css";

interface SearchFormOfferProps {
  onSearch: (id: string, type: 'offer') => void;
}

export default function SearchFormOffer({ onSearch }: SearchFormOfferProps) {
  const [searchId, setSearchId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId.trim()) {
      onSearch(searchId.trim(), 'offer');
    }
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className={styles.searchForm}
    >
      <div className={styles.formGroup}>
        <input
          type="text"
          id="searchId"
          name="searchId"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          placeholder="Search by Offer ID..."
          className={styles.input}
        />

        <button 
          type="submit" 
          className={styles.button}
        >
          🔍 Search Offer
        </button>
      </div>
    </form>
  );
}