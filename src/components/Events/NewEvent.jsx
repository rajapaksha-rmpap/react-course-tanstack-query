import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

import Modal from "../UI/Modal.jsx";
import EventForm from "./EventForm.jsx";
import ErrorBlock from "../UI/ErrorBlock.jsx";

import queryClient, { postNewEvent } from "../../util/http.js";

export default function NewEvent() {
  const navigate = useNavigate();

  const { mutate, isPending, isError, error } = useMutation({
    // mutationKey: [], -> optional cause we don't want to cache the response
    mutationFn: postNewEvent,
    //
    onSuccess: () => {
      // if the request is successfully resolved,
      // -> navigate back to /events
      // -> fetch updated data for recently added events and find your next event sections
      queryClient.invalidateQueries(["events"]);
      navigate("/events");
    },
  });

  function handleSubmit(formData) {
    // send a POST request to the backend with the form data
    mutate(formData);
  }

  return (
    <Modal onClose={() => navigate("../")}>
      <EventForm onSubmit={handleSubmit}>
        {isError && (
          <ErrorBlock
            title="Error occured"
            message={
              error.info?.message ||
              "New event creation failed. Check inputs and try again."
            }
          />
        )}
        {!isPending && (
          <>
            <Link to="../" className="button-text">
              Cancel
            </Link>
            <button type="submit" className="button">
              Create
            </button>
          </>
        )}
        {isPending && (
          <button disabled className="button">
            Submitting...
          </button>
        )}
      </EventForm>
    </Modal>
  );
}
