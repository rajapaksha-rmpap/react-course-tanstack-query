import { QueryClient } from "@tanstack/react-query";

const queryClient = new QueryClient();
export default queryClient;

export const BASE_URL = "http://localhost:3000";

export async function getEvents(meta, searchPrompt) {
  console.log(meta);
  console.log(searchPrompt);

  let url = BASE_URL + "/events";
  if (searchPrompt) {
    url += "?search=" + searchPrompt;
  }
  const response = await fetch(url, { signal: meta.signal });

  if (!response.ok) {
    const error = new Error("An error occurred while fetching the events");
    error.code = response.status;
    error.info = await response.json();
    throw error;
  }

  const { events } = await response.json();

  return events;
}

export async function postNewEvent(eventData) {
  const url = BASE_URL + "/events";
  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify({ event: eventData }),
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = new Error("creating new event failed");
    error.code = response.status;
    error.info = await response.json();
    throw error;
  }

  const { events } = await response.json();

  console.log("http - postNewEvent - new event creation was successful.");
  return events;
}

export async function getRenderableImages(meta) {
  const response = await fetch(BASE_URL + "/events/images", {
    signal: meta.signal,
  });

  if (!response.ok) {
    const error = new Error("failed to get selectable images");
    error.code = response.status;
    error.info = await response.json();
    throw error;
  }

  const { images } = await response.json();

  return images;
}

export async function getEventDetails(meta, eventId) {
  console.log(
    `http - getEventDetails - getting event details for the event - eventId: ${eventId}`
  );

  const response = await fetch(BASE_URL + "/events/" + eventId, {
    signal: meta.signal,
  });

  if (!response.ok) {
    const error = new Error("fetching event details failed");
    error.code = response.status;
    error.info = await response.json();
    console.log("http - getEventDetails - an error occured");
    console.log(error);
    throw error;
  }

  const { event } = await response.json();

  console.log("http - getEventDetails - fetching event details successful");
  return event;
}

export async function deleteEvent(eventId) {
  console.log(`http - deleteEvent - deleting event (eventId: ${eventId})`);
  const response = await fetch(BASE_URL + "/events/" + eventId, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = new Error("deleting event failed");
    error.code = response.status;
    error.info = await response.json();
    console.log(error);
    throw error;
  }

  console.log("event deletion successful");
}

export async function updateEvent({ eventId, eventData }) {
  console.log(`http - updateEvent - updating the event (eventId: ${eventId})`);

  const response = await fetch(BASE_URL + "/events/" + eventId, {
    method: "PUT",
    body: JSON.stringify({ event: eventData }),
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = new Error("updating event failed");
    error.code = response.status;
    error.info = await response.json();
    console.log(error);
    throw error;
  }

  const { event } = await response.json();
  console.log("http - updateEvent - event update is successful");
  return event;
}
