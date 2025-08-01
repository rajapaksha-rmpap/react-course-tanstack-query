import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";

import EventItem from "./EventItem.jsx";
import LoadingIndicator from "../UI/LoadingIndicator.jsx";

import { getEvents } from "../../util/http.js";
import ErrorBlock from "../UI/ErrorBlock.jsx";

export default function FindEventSection() {
  const [searchPrompt, setSearchPrompt] = useState();
  const searchInput = useRef();

  // use isLoading instead of isPending; isPending remains true if the query is disabled
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["events", { searchPrompt }],
    queryFn: ({ signal, queryKey }) => getEvents({ signal, ...queryKey[1] }),
    enabled: searchPrompt !== undefined,
  });

  function handleSubmit(event) {
    event.preventDefault();
    setSearchPrompt(searchInput.current.value);
  }

  let content = <p>Please enter a search term and to find events</p>;
  if (data) {
    content = (
      <ul className="events-list">
        {data.map((event) => (
          <li key={event.id}>
            <EventItem event={event} />
          </li>
        ))}
      </ul>
    );
  }

  if (isLoading) {
    content = <LoadingIndicator />;
  }

  if (isError) {
    content = (
      <ErrorBlock
        title="Something went wrong"
        message={error.info?.message || "couldn't fetch events"}
      />
    );
  }

  return (
    <section className="content-section" id="all-events-section">
      <header>
        <h2>Find your next event!</h2>
        <form onSubmit={handleSubmit} id="search-form">
          <input type="search" placeholder="Search events" ref={searchInput} />
          <button>Search</button>
        </form>
      </header>
      {content}
    </section>
  );
}
