
import { useEffect, useState } from "react";
import { getBhopalTrains } from "../services/trainApi";

function TrainDashboard({ onSendToOLED }) {
  const [trains, setTrains] = useState([]);
  const [station, setStation] = useState("Bhopal Junction");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sendingId, setSendingId] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    async function fetchTrains() {
      try {
        setLoading(true);
        setError("");

        const response = await getBhopalTrains();

        if (!response.success) {
          throw new Error("Unable to retrieve train timetable");
        }

        setStation(response.data.station.name);
        setTrains(response.data.trains || []);

      } catch (err) {
        console.error("Train API error:", err);
        setError(err.message || "Failed to load trains");
      } finally {
        setLoading(false);
      }
    }

    fetchTrains();
  }, []);

  const filteredTrains = trains.filter(({ train }) => {
    const query = search.toLowerCase();

    return (
      train.name.toLowerCase().includes(query) ||
      train.number.includes(query) ||
      train.destination.name.toLowerCase().includes(query)
    );
  });

  async function sendTrainToOLED(item) {
    const { train, stop } = item;

    // Keep the message within the ESP32's 100-character limit.
    const message = [
      `BPL TRAIN`,
      `${train.number} ${train.name}`,
      `Arr: ${stop.arrival}`,
      `Dep: ${stop.departure}`
    ].join("\n");

    try {
      setSendingId(train.number);
      setFeedback("");

      const success = await onSendToOLED(message);

      if (success) {
        setFeedback(`${train.name} sent to OLED successfully!`);
      } else {
        setFeedback("Failed to send message to ESP32.");
      }
    } finally {
      setSendingId(null);
    }
  }

  if (loading) {
    return (
      <section className="train-dashboard">
        <h2>Bhopal Train Timetable</h2>
        <p>Loading train information...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="train-dashboard">
        <h2>Bhopal Train Timetable</h2>
        <p className="train-error">{error}</p>
      </section>
    );
  }

  return (
    <section className="train-dashboard">
      <div className="train-heading">
        <div>
          <h2>Train Timetable</h2>
          <p>{station} · BPL</p>
        </div>

        <span>{trains.length} trains</span>
      </div>

      <input
        className="train-search"
        type="text"
        placeholder="Search by train name, number or destination..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {feedback && (
        <p className="train-feedback">{feedback}</p>
      )}

      <div className="train-list">
        {filteredTrains.map((item) => {
          const { train, stop } = item;

          return (
            <article
              className="train-card"
              key={`${train.number}-${stop.sequence}`}
            >
              <div className="train-card-heading">
                <div>
                  <h3>{train.name}</h3>
                  <p>
                    {train.number} · {train.type}
                  </p>
                </div>
              </div>

              <div className="train-route">
                <div>
                  <small>Arrival</small>
                  <strong>{stop.arrival}</strong>
                </div>

                <div>
                  <small>Departure</small>
                  <strong>{stop.departure}</strong>
                </div>
              </div>

              <p className="train-destination">
                {train.source.name} → {train.destination.name}
              </p>

              <p className="train-days">
                Runs: {train.runDays.join(", ").toUpperCase()}
              </p>

              <button
                className="train-send-button"
                onClick={() => sendTrainToOLED(item)}
                disabled={sendingId !== null}
              >
                {sendingId === train.number
                  ? "Sending..."
                  : "Send to OLED"}
              </button>
            </article>
          );
        })}

        {filteredTrains.length === 0 && (
          <p>No matching trains found.</p>
        )}
      </div>
    </section>
  );
}

export default TrainDashboard;
