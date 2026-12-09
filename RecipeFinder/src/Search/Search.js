// Owner: Jacqueline
// Find and display recipes based on search criteria.

import React, { useState } from "react";
import {View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";

import { useRouter } from "expo-router";
import SearchBar from "../components/SearchBar";
import { recipes } from "../data/recipes";

export default function SearchScreen() {
  const [searchText, setSearchText] = useState("");
  const router = useRouter();

  // Filter recipes by name or ingredient
  const filteredRecipes = recipes.filter((recipe) => {
    const keyword = searchText.trim().toLowerCase();

    const matchesName = recipe.name
      .toLowerCase()
      .includes(keyword);

    const matchesIngredient = recipe.ingredients.some(
      (ingredient) =>
        ingredient.toLowerCase().includes(keyword)
    );

    return matchesName || matchesIngredient;
  });

  // Open the selected recipe
  const openRecipe = (recipe) => {
    router.push({
      pathname: "/recipe/[id]",
      params: { id: String(recipe.id) },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find Your Recipe</Text>

      <SearchBar
        searchText={searchText}
        onSearchChange={setSearchText}
      />

      <Text style={styles.resultCount}>
        {filteredRecipes.length} recipes found
      </Text>

      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.recipeCard}
            onPress={() => openRecipe(item)}
          >
            <Text style={styles.recipeName}>
              {item.name}
            </Text>

            <Text style={styles.category}>
              Category: {item.category}
            </Text>

            <Text style={styles.ingredients}>
              Ingredients: {item.ingredients.join(", ")}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No matching recipes found.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
  },
  resultCount: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  recipeCard: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },
  category: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  ingredients: {
    fontSize: 14,
    color: "#555",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 30,
    color: "#888",
    fontSize: 16,
  },
});
