
import { useState, useEffect } from 'react';
import { Card, Button, Form, Alert } from 'react-bootstrap';

function WalkReminder({ walkingWindows, formatWalkingTime }) {

  const [selectedTime, setSelectedTime] = useState('');
  const [reminder, setReminder] = useState('');
  const [message, setMessage] = useState('');

  //checks if it is time for the user's walk
  useEffect(() => {
    if (!reminder) {
      return;
    }

    const interval = setInterval(() => {
      if (new Date() >= new Date(reminder)) {
        setMessage("It's time for your walk!");
        setReminder('');
      }
    }, 1000);

    return () => clearInterval(interval);

  }, [reminder]);

  //sets the reminder based on the selected walking time
  function scheduleReminder() {
    setReminder(selectedTime);
    setMessage('');
  }

  //cancels the reminder
  function cancelReminder() {
    setReminder('');
    setMessage('');
  }

  return (
    <Card className="reminder-card mt-4">
      <Card.Body>

        <h4>Walking reminder</h4>
        <p>Choose a time for your next walk.</p>

        <Form.Select
          aria-label="Walking reminder time"
          value={selectedTime}
          onChange={e => setSelectedTime(e.target.value)}
          className="mb-3"
        >
          <option value="">Select a walking time</option>

          {walkingWindows.map(window => (
            <option key={window.time} value={window.time}>
              {formatWalkingTime(window.time)}
            </option>
          ))}

        </Form.Select>

        <Button
          variant="success"
          onClick={scheduleReminder}
          disabled={!walkingWindows.some(window => window.time === selectedTime)}
        >
          Set reminder
        </Button>

        {reminder && (
          <Alert variant="info" className="mt-3">
            Reminder set for {formatWalkingTime(reminder)}.

            <Button
              variant="outline-secondary"
              size="sm"
              className="ms-2"
              onClick={cancelReminder}
            >
              Cancel
            </Button>
          </Alert>
        )}

        {message && (
          <Alert variant="success" className="mt-3">
            {message}
          </Alert>
        )}

        <small className="text-muted d-block mt-3">
          Keep the Home page open to receive your reminder.
        </small>

      </Card.Body>
    </Card>
  );
}

export default WalkReminder;
