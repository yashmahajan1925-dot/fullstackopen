import { useState, useEffect } from 'react'
import axios from 'axios'

const CountryDetail = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const languages = country.languages ? Object.values(country.languages) : []
  const capital = country.capital ? country.capital[0] : 'N/A'

  useEffect(() => {
    const api_key = import.meta.env.VITE_SOME_KEY
    const latlng = country.capitalInfo?.latlng || country.latlng
    if (!api_key || !latlng) return

    const [lat, lon] = latlng
    axios
      .get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}&units=metric`
      )
      .then(response => {
        setWeather(response.data)
      })
      .catch(error => {
        console.error('Weather fetch error:', error)
      })
  }, [country])

  return (
    <div>
      <h1>{country.name.common}</h1>
      <div>Capital {capital}</div>
      <div>Area {country.area}</div>

      <h2>Languages</h2>
      <ul>
        {languages.map(lang => (
          <li key={lang}>{lang}</li>
        ))}
      </ul>

      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="180"
      />

      {weather && (
        <div>
          <h2>Weather in {capital}</h2>
          <div>Temperature {weather.main.temp} Celsius</div>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <div>Wind {weather.wind.speed} m/s</div>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
      })
  }, [])

  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    setSelectedCountry(null)
  }

  const filteredCountries = search
    ? countries.filter(country =>
        country.name.common.toLowerCase().includes(search.toLowerCase())
      )
    : []

  const renderContent = () => {
    if (!search) {
      return null
    }

    if (selectedCountry) {
      return <CountryDetail key={selectedCountry.cca3} country={selectedCountry} />
    }

    if (filteredCountries.length > 10) {
      return <div>Too many matches, specify another filter</div>
    }

    if (filteredCountries.length > 1) {
      return (
        <div>
          {filteredCountries.map(country => (
            <div key={country.cca3}>
              {country.name.common}{' '}
              <button onClick={() => setSelectedCountry(country)}>Show</button>
            </div>
          ))}
        </div>
      )
    }

    if (filteredCountries.length === 1) {
      return (
        <CountryDetail
          key={filteredCountries[0].cca3}
          country={filteredCountries[0]}
        />
      )
    }

    return <div>No matches found</div>
  }

  return (
    <div>
      <div>
        find countries <input value={search} onChange={handleSearchChange} />
      </div>
      {renderContent()}
    </div>
  )
}

export default App
