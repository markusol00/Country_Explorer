import { useState, useEffect } from "react";
import type { UserCountry } from "../../Types/UserCountry";
import CountryListCard from "../../Componentss/CountryListCard";
import "./MyCountriesPage.css";
function MyCountriesPage() {
  const [userCountries, setUserCountries] = useState<UserCountry[]>([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [continent, setContinent] = useState("");
  const [sort, setSort] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);

  const countriesPerPage = 6;

  //FUNCTION FOR STATUS HANDLING CHANGE
  function handleStatusChange(newStatus: string) {
    setStatus(newStatus);
    setCurrentPage(1);
  }

  useEffect(() => {
    console.log("Status is changed!");
  }, [status]); //dependencyarrayen er hva den skal lytte til for å kjøre kodeen (status)

  useEffect(() => {
    async function fetchUserCountries() {
      try {
        const accessToken = sessionStorage.getItem("accessToken");

        const response = await fetch("http://localhost:3000/my-countries", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const fetchedUserCountries = await response.json();

        if (!response.ok) {
          console.error(fetchUserCountries);
        }

        setUserCountries(fetchedUserCountries);
      } catch (error) {
        console.error(error);
      }
    }

    fetchUserCountries();
  }, []);

  //Filtering
  const filteredCountries = userCountries.filter((country) => {
    const matchesStatus = status === "" || country.status === status;

    const matchesSearch = country.country.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesContinent =
      continent === "" || country.country.continent === continent;

    return matchesStatus && matchesSearch && matchesContinent;
  });

  //Sorting
  const sortedCountries = [...filteredCountries].sort((a, b) => {
    if (sort === "az") {
      return a.country.name.localeCompare(b.country.name);
    }
    if (sort === "za") {
      return b.country.name.localeCompare(a.country.name);
    }
    return 0;
  });

  // PAGINATION
  const totalPages = Math.ceil(sortedCountries.length / countriesPerPage);

  const startIndex = (currentPage - 1) * countriesPerPage;

  const visibleCountries = sortedCountries.slice(
    startIndex,
    startIndex + countriesPerPage,
  );

  return (
    <div className="my-countries-page">
      <header className="my-countries-heading">
        <h1>My countries</h1>
        <p>Your personal collection of countries and adventures</p>
      </header>
      <nav className="statusFilterbar">
        <ul>
          <li>
            <button
              className={status === "" ? "selected" : ""}
              onClick={() => {
                handleStatusChange("");
              }}
            >
              All
            </button>
          </li>

          <li>
            <button
              className={status === "visited" ? "selected" : ""}
              onClick={() => {
                handleStatusChange("visited");
              }}
            >
              Visited
            </button>
          </li>

          <li>
            <button
              className={status === "planning" ? "selected" : ""}
              onClick={() => {
                handleStatusChange("planning");
              }}
            >
              Planning
            </button>
          </li>
          <li>
            <button
              className={status === "wishlist" ? "selected" : ""}
              onClick={() => {
                handleStatusChange("wishlist");
              }}
            >
              Wishlist
            </button>
          </li>
        </ul>
      </nav>
      <section className="country-filter-controls">
        <input
          type="search"
          aria-label="Search countries"
          placeholder="Search for a country..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setCurrentPage(1);
          }}
        />

        <select
          aria-label="Filter by continent"
          value={continent}
          onChange={(event) => {
            setContinent(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">All continents</option>
          <option value="Europe">Europe</option>
          <option value="Asia">Asia</option>
          <option value="Africa">Africa</option>
          <option value="Americas">Americas</option>
          <option value="Oceania">Oceania</option>
          <option value="Antarctic">Antarctic</option>
        </select>

        <select
          aria-label="Sort countries"
          value={sort}
          onChange={(event) => {
            setSort(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="default">Default order</option>
          <option value="az">Name: A–Z</option>
          <option value="za">Name: Z–A</option>
        </select>
      </section>

      <p className="country-result-count">
        {filteredCountries.length} countries found
      </p>

      <section className="my-countries-grid">
        {visibleCountries.map((country) => (
          <CountryListCard
            key={country.id}
            country={country.country}
            status={country.status}
          />
        ))}
      </section>

      {visibleCountries.length === 0 && (
        <div className="countries-empty-state">
          <span>🌍</span>
          <h2>No countries found</h2>
          <p>Try changing your search or filters.</p>
        </div>
      )}

      {totalPages > 1 && (
        <nav className="country-pagination" aria-label="Pagination">
          <button
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            ‹
          </button>

          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index + 1}
              className={currentPage === index + 1 ? "active-page" : ""}
              aria-current={currentPage === index + 1 ? "page" : undefined}
              onClick={() => setCurrentPage(index + 1)}
            >
              {index + 1}
            </button>
          ))}

          <button
            aria-label="Next page"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            ›
          </button>
        </nav>
      )}
    </div>
  );
}

export default MyCountriesPage;
