import { useNavigate, useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";

import Modal from "../UI/Modal.jsx";
import EventForm from "./EventForm.jsx";
import LoadingIndicator from "../UI/LoadingIndicator.jsx";

import queryClient, { getEventDetails, updateEvent } from "../../util/http.js";
import ErrorBlock from "../UI/ErrorBlock.jsx";

export default function EditEvent() {
  const navigate = useNavigate();
  const { id: eventId } = useParams();

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["event", { eventId }],
    queryFn: (meta) => getEventDetails(meta, eventId),
  });

  const {
    mutate,
    isPending: isUpdatePending,
    isError: isUpdateError,
    error: updateError,
  } = useMutation({
    mutationFn: updateEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["events"],
        refetchType: "none",
      });
      queryClient.invalidateQueries(["event", { eventId }]);
      navigate("../");
    },
  });

  function handleSubmit(formData) {
    mutate({ eventId, eventData: formData });
  }

  function handleClose() {
    navigate("../");
  }

  let content = <></>;
  if (isError) {
    content = (
      <>
        <ErrorBlock
          title="Loading event details failed"
          message={
            error.info?.message ||
            "Something went wrong. Pleaser try again later."
          }
        />
        <div className="form-actions">
          <button onClick={() => navigate("../")} className="button">
            Okay
          </button>
        </div>
      </>
    );
  }
  if (data) {
    content = (
      <>
        {isUpdateError && (
          <ErrorBlock
            title="Event update failed"
            message={
              updateError.info?.message ||
              "Something went wrong. Please try again later."
            }
          />
        )}
        <EventForm inputData={data} onSubmit={handleSubmit}>
          {!isUpdatePending && (
            <Link to="../" className="button-text">
              Cancel
            </Link>
          )}
          <button type="submit" disabled={isUpdatePending} className="button">
            {isUpdatePending ? "Updating" : "Update"}
          </button>
        </EventForm>
      </>
    );
  }
  if (isPending) {
    content = (
      <div className="center">
        <LoadingIndicator />
      </div>
    );
  }

  return <Modal onClose={handleClose}>{content}</Modal>;
}
