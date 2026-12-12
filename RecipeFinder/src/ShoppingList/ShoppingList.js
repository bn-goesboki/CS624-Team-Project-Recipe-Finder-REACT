// code goes here
// we need to assign an owner. the navigation logic doesn't exist yet so this is a reminder


import React, { useContext, useState } from "react";
import {View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from "react-native";

import RecipeContext from "../RecipeContext";

export default function ShoppingListScreen() {
  const {
    shoppingList,
    addIngredients,
    togglePurchased,
    removeIngredient,
    editIngredient,
    clearShoppingList,
  } = useContext(RecipeContext);

  const [ingredient, setIngredient] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState("");

  const normalize = (name) =>
    name.trim().replace(/\s+/g, " ").toLowerCase();

  // Add an ingredient manually
  const handleAdd = () => {
    if (!ingredient.trim()) {
      setError("Please enter an ingredient.");
      return;
    }

    const duplicate = shoppingList.some(
      (item) =>
        normalize(item.name) === normalize(ingredient)
    );

    if (duplicate) {
      setError("This ingredient already exists.");
      return;
    }

    addIngredients([ingredient]);
    setIngredient("");
    setError("");
  };

  // Start editing
  const startEditing = (item) => {
    setEditingId(item.id);
    setEditText(item.name);
    setError("");
  };

  // Save edited ingredient
  const saveEdit = () => {
    if (!editText.trim()) {
      setError("Ingredient name cannot be empty.");
      return;
    }

    const duplicate = shoppingList.some(
      (item) =>
        item.id !== editingId &&
        normalize(item.name) === normalize(editText)
    );

    if (duplicate) {
      setError("This ingredient already exists.");
      return;
    }

    editIngredient(editingId, editText);
    setEditingId(null);
    setEditText("");
    setError("");
  };

  const purchasedCount = shoppingList.filter(
    (item) => item.purchased
  ).length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shopping List</Text>

      <Text style={styles.subtitle}>
        Manage ingredients added from your recipes.
      </Text>

      <Text style={styles.count}>
        {purchasedCount} of {shoppingList.length} purchased
      </Text>

      {/* Add ingredient manually */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter ingredient"
          value={ingredient}
          onChangeText={(text) => {
            setIngredient(text);
            setError("");
          }}
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAdd}
        >
          <Text style={styles.buttonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {error !== "" && (
        <Text style={styles.error}>{error}</Text>
      )}

      {/* Display shopping list */}
      <FlatList
        data={shoppingList}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View style={styles.itemContainer}>
            {editingId === item.id ? (
              <View style={styles.editContainer}>
                <TextInput
                  style={styles.input}
                  value={editText}
                  onChangeText={setEditText}
                />

                <TouchableOpacity onPress={saveEdit}>
                  <Text style={styles.editButton}>
                    Save
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setEditingId(null);
                    setError("");
                  }}
                >
                  <Text style={styles.removeButton}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.itemInfo}
                  onPress={() =>
                    togglePurchased(item.id)
                  }
                >
                  <Text style={styles.checkbox}>
                    {item.purchased ? "☑" : "☐"}
                  </Text>

                  <Text
                    style={[
                      styles.itemName,
                      item.purchased && styles.purchased,
                    ]}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => startEditing(item)}
                >
                  <Text style={styles.editButton}>
                    Edit
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    removeIngredient(item.id)
                  }
                >
                  <Text style={styles.removeButton}>
                    Remove
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🛒</Text>

            <Text style={styles.emptyTitle}>
              Your shopping list is empty.
            </Text>

            <Text style={styles.subtitle}>
              Add ingredients from Recipe Details
              or enter them manually.
            </Text>
          </View>
        }
      />

      {shoppingList.length > 0 && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => {
            clearShoppingList();
            setEditingId(null);
            setError("");
          }}
        >
          <Text style={styles.buttonText}>
            Clear Shopping List
          </Text>
        </TouchableOpacity>
      )}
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
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 15,
    textAlign: "center",
  },
  count: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 15,
  },
  inputContainer: {
    flexDirection: "row",
    marginBottom: 15,
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
  },
  addButton: {
    backgroundColor: "#388E3C",
    padding: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  itemInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  itemName: {
    fontSize: 16,
    flexShrink: 1,
  },
  checkbox: {
    fontSize: 24,
    marginRight: 10,
  },
  purchased: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  editContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  editButton: {
    color: "#1976D2",
    fontWeight: "bold",
    marginLeft: 8,
  },
  removeButton: {
    color: "#D32F2F",
    fontWeight: "bold",
    marginLeft: 10,
  },
  error: {
    color: "#D32F2F",
    marginBottom: 10,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 70,
  },
  emptyIcon: {
    fontSize: 50,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  clearButton: {
    backgroundColor: "#D32F2F",
    padding: 15,
    borderRadius: 8,
    marginTop: 15,
  },
});
