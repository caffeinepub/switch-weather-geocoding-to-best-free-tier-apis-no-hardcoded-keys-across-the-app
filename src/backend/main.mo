import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";
import Time "mo:core/Time";

actor {
  include MixinStorage();

  // Types
  type WeatherData = {
    location : Text;
    temperature : Float;
    humidity : Nat;
    rainfall : Float;
    windSpeed : Float;
    timestamp : Int;
  };

  type Alert = {
    location : Text;
    severity : Text;
    description : Text;
    timestamp : Int;
    isActive : Bool;
  };

  type HistoricalRecord = {
    location : Text;
    year : Int;
    rainfall : Float;
    floodIncidents : Nat;
    waterLevel : Float;
  };

  type AlertHistoryEntry = {
    id : Text;
    entry : Alert;
  };

  type CitySearchEntry = {
    location : Text;
    count : Int;
  };

  // Weather data structure
  module WeatherData {
    public func compare(weatherData1 : WeatherData, weatherData2 : WeatherData) : Order.Order {
      switch (Text.compare(weatherData1.location, weatherData2.location)) {
        case (#equal) {
          Float.compare(weatherData1.temperature, weatherData2.temperature);
        };
        case (order) { order };
      };
    };
  };

  // Alerts data structure
  module Alert {
    public func compare(alert1 : Alert, alert2 : Alert) : Order.Order {
      switch (Text.compare(alert1.location, alert2.location)) {
        case (#equal) {
          Int.compare(alert1.timestamp, alert2.timestamp);
        };
        case (order) { order };
      };
    };
  };

  // Historical records data structure
  module HistoricalRecord {
    public func compare(record1 : HistoricalRecord, record2 : HistoricalRecord) : Order.Order {
      switch (Text.compare(record1.location, record2.location)) {
        case (#equal) {
          Int.compare(record1.year, record2.year);
        };
        case (order) { order };
      };
    };
  };

  // Compare AlertHistoryEntry by id
  module AlertHistoryEntry {
    public func compare(entry1 : AlertHistoryEntry, entry2 : AlertHistoryEntry) : Order.Order {
      Text.compare(entry1.id, entry2.id);
    };
  };

  // Data storage
  let weatherDataStore = Map.empty<Text, WeatherData>();
  let alertsStore = Map.empty<Text, Alert>();
  let historicalRecordsStore = Map.empty<Text, List.List<HistoricalRecord>>();
  let alertHistoryStore = Map.empty<Text, Alert>();
  let searchPreferences = Map.empty<Text, Int>(); // location -> search count

  // Weather data caching
  public shared ({ caller }) func cacheWeatherData(location : Text, temperature : Float, humidity : Nat, rainfall : Float, windSpeed : Float) : async () {
    let weatherData : WeatherData = {
      location;
      temperature;
      humidity;
      rainfall;
      windSpeed;
      timestamp = Time.now();
    };
    weatherDataStore.add(location, weatherData);
  };

  public query ({ caller }) func getCachedWeatherData(location : Text) : async WeatherData {
    switch (weatherDataStore.get(location)) {
      case (null) { Runtime.trap("No weather data available for this location") };
      case (?data) { data };
    };
  };

  // Alerts management
  public shared ({ caller }) func addAlert(location : Text, severity : Text, description : Text) : async () {
    let alert : Alert = {
      location;
      severity;
      description;
      timestamp = Time.now();
      isActive = true;
    };
    alertsStore.add(location, alert);
    alertHistoryStore.add(Time.now().toText(), alert);
  };

  public query ({ caller }) func getActiveAlerts() : async [Alert] {
    alertsStore.values().toArray().sort();
  };

  public query ({ caller }) func getAlertHistory() : async [AlertHistoryEntry] {
    alertHistoryStore.toArray().map(func((id, entry)) { { id; entry } });
  };

  // Historical records management
  public shared ({ caller }) func addHistoricalRecord(location : Text, year : Int, rainfall : Float, floodIncidents : Nat, waterLevel : Float) : async () {
    let newRecord : HistoricalRecord = {
      location;
      year;
      rainfall;
      floodIncidents;
      waterLevel;
    };

    let existingRecords = switch (historicalRecordsStore.get(location)) {
      case (null) { List.empty<HistoricalRecord>() };
      case (?records) { records };
    };

    existingRecords.add(newRecord);
    historicalRecordsStore.add(location, existingRecords);
  };

  public query ({ caller }) func getHistoricalRecords(location : Text) : async [HistoricalRecord] {
    switch (historicalRecordsStore.get(location)) {
      case (null) { [] };
      case (?records) { records.toArray().sort() };
    };
  };

  // City search & preferences
  public shared ({ caller }) func recordCitySearch(location : Text) : async () {
    let count = switch (searchPreferences.get(location)) {
      case (null) { 0 };
      case (?c) { c };
    };
    searchPreferences.add(location, count + 1);
  };

  public query ({ caller }) func getMostSearchedCities() : async [CitySearchEntry] {
    searchPreferences.toArray().map(func((location, count)) { { location; count } });
  };
};
