import axios from "axios";

export const newsAPI = {
  getNews: async () => {
    try {
      const response = await axios.get("https://newsapi.org/v2/top-headlines", {
        params: {
          country: "us",
          apiKey: "YOUR_API_KEY" // replace with your key
        }
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching news:", error);
      return [];
    }
  }
};
