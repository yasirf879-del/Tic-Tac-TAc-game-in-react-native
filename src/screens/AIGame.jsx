
import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  StyleSheet,
} from "react-native";

import { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { BlurView } from "expo-blur";
import * as Icon from "@expo/vector-icons";

import Profile from "./Profile";
import ScoreBoard from "./ScoreBoard";
import HomeComponent from "./HomeComponent";

import { checkWinner } from "../home/gameLogic";
import { getBestMove } from "../home/aiLogic";

export default function AIGame() {
  const navigation = useNavigation();

  // Game states
  const [board, setBoard] = useState([
    "", "", "", "", "", "", "", "", "",
  ]);

  const [currentPlayer, setCurrentPlayer] = useState("X");
  const [winner, setWinner] = useState(null);
  const [isDraw, setIsDraw] = useState(false);
  const [winningPattern, setWinningPattern] = useState(null);
  const [isBotThinking, setIsBotThinking] = useState(false);

  // Footer popup states
  const [showHome, setShowHome] = useState(false);
  const [showScore, setShowScore] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Separate Bot mode statistics
  const [totalGames, setTotalGames] = useState(0);
  const [playerXWins, setPlayerXWins] = useState(0);
  const [playerOWins, setPlayerOWins] = useState(0);
  const [drawGames, setDrawGames] = useState(0);

  // Responsive board size
  const { width } = useWindowDimensions();
  const boxSize = Math.min(
    100,
    Math.floor((width * 0.82) / 3.2)
  );

  // Human player move
  const handlePlayerMove = (index) => {
    if (
      currentPlayer !== "X" ||
      winner ||
      isDraw ||
      isBotThinking ||
      board[index] !== ""
    ) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = "X";

    setBoard(nextBoard);

    const result = checkWinner(nextBoard);

    if (result) {
      setWinner(result.player);
      setWinningPattern(result.pattern);

      setPlayerXWins((prev) => prev + 1);
      setTotalGames((prev) => prev + 1);

      return;
    }

    if (!nextBoard.includes("")) {
      setIsDraw(true);
      setDrawGames((prev) => prev + 1);
      setTotalGames((prev) => prev + 1);

      return;
    }

    setCurrentPlayer("O");
  };

  // Automatic AI move
  useEffect(() => {
    if (currentPlayer !== "O" || winner || isDraw) {
      return;
    }

    setIsBotThinking(true);

    const timer = setTimeout(() => {
      const move = getBestMove([...board]);

      if (move !== -1) {
        const nextBoard = [...board];
        nextBoard[move] = "O";

        setBoard(nextBoard);

        const result = checkWinner(nextBoard);

        if (result) {
          setWinner(result.player);
          setWinningPattern(result.pattern);

          setPlayerOWins((prev) => prev + 1);
          setTotalGames((prev) => prev + 1);
        } else if (!nextBoard.includes("")) {
          setIsDraw(true);

          setDrawGames((prev) => prev + 1);
          setTotalGames((prev) => prev + 1);
        } else {
          setCurrentPlayer("X");
        }
      }

      setIsBotThinking(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [currentPlayer, board, winner, isDraw]);

  // Reset game
  const resetGame = () => {
    setBoard(["", "", "", "", "", "", "", "", ""]);
    setCurrentPlayer("X");
    setWinner(null);
    setIsDraw(false);
    setWinningPattern(null);
    setIsBotThinking(false);
  };

  // Game status
  const getStatus = () => {
    if (winner === "X") return "You Win! 🎉";
    if (winner === "O") return "Bot Wins! 🤖";
    if (isDraw) return "It's a Draw!";
    if (isBotThinking) return "Bot is thinking...";
    return "Your Turn (X)";
  };

  // Render individual board cell
  const renderBox = (index) => {
    const isWinningCell = winningPattern?.includes(index);

    return (
      <TouchableOpacity
        key={index}
        activeOpacity={0.7}
        disabled={
          currentPlayer !== "X" ||
          winner !== null ||
          isDraw ||
          isBotThinking ||
          board[index] !== ""
        }
        onPress={() => handlePlayerMove(index)}
        style={[
          styles.box,
          {
            width: boxSize,
            height: boxSize,
          },
          isWinningCell && styles.winningBox,
        ]}
      >
        <Text
          style={[
            styles.boxText,
            {
              fontSize: boxSize * 0.55,
              color:
                board[index] === "X"
                  ? "#7C4DFF"
                  : "#00897B",
            },
          ]}
        >
          {board[index]}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.headercontainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon.Ionicons
            name="arrow-back"
            size={24}
            color="#ffffff"
          />
        </TouchableOpacity>

        <Text style={styles.headerText}>Play with Bot</Text>

        <Text style={styles.saloganText}>
          Challenge the AI 🤖
        </Text>
      </View>

      {/* Game Status */}
      <View style={styles.playerTurncontainer}>
        <Text style={styles.turnText}>Game Status</Text>

        <Text style={styles.choiceText}>
          {getStatus()}
        </Text>

        <Text style={styles.turnStatus}>
          You: X {"  "} | {"  "} Bot: O
        </Text>
      </View>

      {/* Game Board */}
      <View style={styles.gameContainer}>
        <View style={styles.board}>
          <View style={styles.row}>
            {renderBox(0)}
            {renderBox(1)}
            {renderBox(2)}
          </View>

          <View style={styles.row}>
            {renderBox(3)}
            {renderBox(4)}
            {renderBox(5)}
          </View>

          <View style={styles.row}>
            {renderBox(6)}
            {renderBox(7)}
            {renderBox(8)}
          </View>
        </View>
      </View>

      {/* New Game Button */}
      <TouchableOpacity
        style={styles.NEWGAME}
        onPress={resetGame}
        activeOpacity={0.8}
      >
        <Icon.Ionicons
          name="refresh"
          size={20}
          color="#ffffff"
        />

        <Text style={styles.buttonText}>
          New Game
        </Text>
      </TouchableOpacity>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerIcon}
          onPress={() => setShowHome(true)}
        >
          <Icon.Ionicons
            name="home"
            size={20}
            color="black"
          />

          <Text style={styles.footerText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerIcon}
          onPress={() => setShowScore(true)}
        >
          <Icon.Ionicons
            name="trophy"
            size={20}
            color="black"
          />

          <Text style={styles.footerText}>Score</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerIcon}
          onPress={() => setShowProfile(true)}
        >
          <Icon.Ionicons
            name="person"
            size={20}
            color="black"
          />

          <Text style={styles.footerText}>Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Home Popup */}
      {showHome && (
        <View style={styles.overlay}>
          <BlurView
            intensity={100}
            tint="dark"
            style={styles.backdrop}
          />

          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={() => setShowHome(false)}
          />

          <HomeComponent
            onClose={() => setShowHome(false)}
            onConfirm={() => {
              setShowHome(false);
              navigation.navigate("Dashboard");
            }}
          />
        </View>
      )}

      {/* Profile Popup */}
      {showProfile && (
        <View style={styles.overlay}>
          <BlurView
            intensity={100}
            tint="dark"
            style={styles.backdrop}
          />

          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={() => setShowProfile(false)}
          />

          <Profile
            onClose={() => setShowProfile(false)}
            totalGames={totalGames}
            playerXWins={playerXWins}
            playerOWins={playerOWins}
            drawGames={drawGames}
          />
        </View>
      )}

      {/* Score Popup */}
      {showScore && (
        <View style={styles.overlay}>
          <BlurView
            intensity={100}
            tint="dark"
            style={styles.backdrop}
          />

          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={() => setShowScore(false)}
          />

          <ScoreBoard
            onClose={() => setShowScore(false)}
            totalGames={totalGames}
            playerXWins={playerXWins}
            playerOWins={playerOWins}
            drawGames={drawGames}
          />
        </View>
      )}
    </View>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },

  headercontainer: {
    width: "100%",
    height: 110,
    backgroundColor: "#7C4DFF",
    justifyContent: "center",
    alignItems: "center",
  },

  backButton: {
    position: "absolute",
    left: 16,
    top: 42,
  },

  headerText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    paddingTop: 20,
  },

  saloganText: {
    color: "#ffffff",
    marginTop: 4,
  },

  playerTurncontainer: {
    width: "90%",
    minHeight: 110,
    marginTop: 20,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    borderRadius: 15,
    borderWidth: 1,
    backgroundColor: "#ffffff",
    borderColor: "#E0E0E0",
  },

  turnText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333333",
  },

  choiceText: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#7C4DFF",
    marginTop: 5,
  },

  turnStatus: {
    fontSize: 14,
    color: "#555555",
    marginTop: 5,
  },

  gameContainer: {
    width: "90%",
    marginTop: 25,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    elevation: 2,
    borderRadius: 15,
    borderWidth: 1,
    backgroundColor: "#ffffff",
    borderColor: "#cccccc",
  },

  board: {
    alignItems: "center",
  },

  row: {
    flexDirection: "row",
  },

  box: {
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    backgroundColor: "#d9e9eb",
    borderColor: "#4e99cf",
  },

  boxText: {
    fontWeight: "bold",
    textAlign: "center",
  },

  winningBox: {
    backgroundColor: "#DFF6DD",
    borderWidth: 2,
    borderColor: "#2E7D32",
  },

  NEWGAME: {
    width: "55%",
    height: 45,
    backgroundColor: "#7C4DFF",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 25,
    flexDirection: "row",
    gap: 8,
    elevation: 3,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },

  // Footer
  footer: {
    width: "100%",
    height: 80,
    backgroundColor: "#fff",
    justifyContent: "space-around",
    marginTop: 40,
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
  },

  footerText: {
    fontSize: 12,
    fontWeight: "bold",
    paddingBottom: 20,
  },

  footerIcon: {
    alignItems: "center",
    justifyContent: "center",
  },

  // Popup overlays
  overlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
    elevation: 10,
  },

  backdrop: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
});
