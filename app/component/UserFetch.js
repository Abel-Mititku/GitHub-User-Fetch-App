"use client";
import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import Image from "next/image";

export default function GithubUser() {
  const [username, setUsername] = useState("");
  const [users, setUser] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const cardRef = useRef([]);
  const errorRef = useRef(null);
  const emptyRef = useRef(null);

  cardRef.current = [];

  useEffect(() => {
    let storedUsers = JSON.parse(localStorage.getItem("users"));
    if (storedUsers) {
      setUser(storedUsers);
    }
  }, []);
  async function handleLoad() {
    setError(null);
    setLoading(true);

    try {
      if (!username.trim()) {
        setError("Username cannot be empty");
        setLoading(false);
        return;
      }

      const res = await fetch(`https://api.github.com/users/${username}`);

      if (!res.ok) {
        throw new Error("Error loading the user");
      }
      const data = await res.json();
      let u = users.find(
        (user) =>
          user.login.trim().toLowerCase() ===
          username.trim().toLocaleLowerCase()
      );
      if (u) {
        setError("User already exist");
        setLoading(false);
        return;
      }
      setUser([...users, { ...data, isBookmarked: false }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setUsername("");
    }
  }

  const addToRef = (el) => {
    if (el && !cardRef.current.includes(el)) {
      cardRef.current.push(el);
    }
  };

  const handleBookmark = (id) => {
    let updated = users.map((user) =>
      user.id === id ? { ...user, isBookmarked: !user.isBookmarked } : user
    );
    setUser(updated);
    localStorage.setItem("users", JSON.stringify(updated));
  };

  const sort = (order) => {
    let sorted = [...users].sort((a, b) => {
      let nameA = (a.name || "").trim().toLocaleLowerCase();
      let nameB = (b.name || "").trim().toLocaleLowerCase();
      if (order === "ascending") {
        return nameA.localeCompare(nameB);
      } else if (order === "descending") {
        return nameB.localeCompare(nameA);
      } else {
        return 0;
      }
    });
    setUser(sorted);
    localStorage.setItem("users", JSON.stringify(sorted));
  };

  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (cardRef.current.length) {
      gsap.fromTo(
        cardRef.current,
        {
          opacity: 0,
          y: -20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
        }
      );
    }
    gsap.fromTo(
      errorRef.current,
      {
        x: -50,
      },
      {
        x: 0,
        duration: 1,
      }
    );
    gsap.fromTo(
      emptyRef.current,
      {
        opacity: 0,
      },
      {
        opacity: 1,
        duration: 1,
      }
    );
    cardRef.current.forEach((card) => {
      gsap.fromTo(
        card.querySelectorAll(".text-section"),
        {
          opacity: 0,
          y: 5,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
        }
      );
    });
  }, [users]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 px-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <input
            type="text"
            placeholder="Enter GitHub username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleLoad();
              }
            }}
            className="py-2 px-3 w-full sm:w-72 md:w-[30rem] border border-gray-300 rounded focus:border-sky-300 focus:outline-none"
          />
          <button
            className="bg-sky-300 rounded-sm w-auto px-4 h-auto hover:bg-sky-500 cursor-pointer"
            onClick={handleLoad}
          >
            Load
          </button>
        </div>
        {users.length !== 0 && !loading && (
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <button
              onClick={() => {
                let res = window.confirm("Remove all users?");
                if (res) {
                  setUser([]);
                  localStorage.removeItem("users");
                  setError(null);
                }
              }}
              className="bg-red-300 px-4 h-auto hover:bg-red-600 cursor-pointer rounded-sm"
            >
              Clear all
            </button>
            <button
              onClick={() => sort("ascending")}
              className="bg-green-400 px-4 h-auto hover:bg-green-600 rounded-sm cursor-pointer "
            >
              Ascending
            </button>
            <button
              onClick={() => sort("descending")}
              className="bg-green-400 px-4 h-auto hover:bg-green-600 rounded-sm"
            >
              Descending
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="text-center my-4">
          <p>Loading</p>
        </div>
      )}
      {error && (
        <div
          className="bg-red-100 text-red-700 px-4 py-2 rounded my-2 text-center"
          ref={errorRef}
        >
          {error}
        </div>
      )}
      {users.length === 0 && (
        <div className="text-center" ref={emptyRef}>
          No user loaded yet
        </div>
      )}
      <div className="grid gap-4 px-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {users.length !== 0 &&
          !loading &&
          users.map((user) => (
            <div
              key={user.id || user.login}
              ref={addToRef}
              className="w-full max-w-xs rounded shadow-md flex flex-col items-center bg-white p-4 mx-auto hover:shadow-2xl"
            >
              <Image
                src={user.avatar_url}
                alt={`avatar of ${user.login || "GiHub user profile"}`}
                width={150}
                height={150}
                className="rounded-full"
              />

              <div className="text-center mt-2 space-y-1">
                <h1 className="text-section font-bold text-lg hover:underline cursor-pointer">
                  {!user.name || user.name.trim() === ""
                    ? "No name"
                    : user.name}
                </h1>
                <p className="text-section text-sm text-gray-600 truncate hover:underline cursor-pointer">
                  {user.bio}
                </p>
                <p className="text-section text-sm hover:underline cursor-pointer">
                  <strong>Followers:</strong> {user.followers}
                </p>
                <p className="text-section text-sm hover:underline cursor-pointer">
                  <strong>Following:</strong> {user.following}
                </p>
              </div>

              <a
                href={user.html_url}
                target="_blank"
                className="text-section text-sky-600 font-sm hover:underline mt-2"
              >
                Visit GitHub Profile
              </a>
              <button
                className="text-sectionbg-red-300 px-4 h-11 hover:bg-red-600 cursor-pointer rounded-sm"
                onClick={() => {
                  let res = window.confirm(
                    "The selected item is going to be deleted ?"
                  );
                  if (res) {
                    setUser(users.filter((u) => u.id !== user.id));
                  }
                }}
              >
                Remove ❌
              </button>
              <button
                onClick={() => handleBookmark(user.id)}
                className="text-section bg-yellow-300 mt-2 px-4 h-11 hover:bg-yellow-600 cursor-pointer rounded-sm"
              >
                {user.isBookmarked ? "Bookmarked ★" : "Bookmark ☆"}
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
