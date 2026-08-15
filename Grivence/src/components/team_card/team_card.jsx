// src/components/TeamCard.jsx
import React from "react";

const TeamCard = ({ name, prn, course, center, location, image, about }) => {
  return (
    <div className="team-card">
      <img src={image} alt={name} className="team-image" />
      <div className="team-info">
        <h4>Name: {name}</h4>
        <h4>PRN NO: {prn}</h4>
        <h4>Course: {course}</h4>
        <h4>Center: {center}</h4>
        <h4>Location: {location}</h4>
        <p>{about}</p>
      </div>
    </div>
  );
};
export default TeamCard;
