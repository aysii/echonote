export default function Participants({
    participants,
}) {

    console.log("Participants:", participants);
    return (
        <div
            style={{
                border: "1px solid #444",
                padding: 15,
                borderRadius: 10,
                marginBottom: 20,
            }}
        >
            <h2>Participants</h2>

            {participants.length === 0 ? (
                <p>No participants yet.</p>
            ) : (
                participants.map((user, index) => (
                    <div
                        key={user.uid || index}
                        style={{
                            marginBottom: 10,
                            padding: 10,
                            border: "1px solid #666",
                            borderRadius: 8,
                        }}
                    >
                        <strong>
                            {user.firstName} {user.lastName}

                            {user.isHost && (
                                <span
                                    style={{
                                        color: "#FFD700",
                                        marginLeft: 10,
                                    }}
                                >
                                    👑 HOST
                                </span>
                            )}
                        </strong>

                        <br />

                        @{user.username}
                    </div>
                ))
            )}
        </div>
    );
}