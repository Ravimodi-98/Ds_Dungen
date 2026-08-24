import { DSRoomType, Mission } from './MissionTypes';

export class MissionGenerator {
  /**
   * Generates a series of logically valid randomized missions for the specified room.
   */
  public static generateRoomMissions(roomType: DSRoomType, missionCount = 4): Mission[] {
    switch (roomType) {
      case 'stack':
        return this.generateStackMissions(missionCount);
      case 'queue':
        return this.generateQueueMissions(missionCount);
      case 'linkedlist':
        return this.generateLinkedListMissions(missionCount);
      case 'bst':
        return this.generateBSTMissions(missionCount);
      case 'graph':
        return this.generateGraphMissions(missionCount);
      case 'boss':
        return this.generateBossMissions();
      default:
        return [];
    }
  }

  private static generateStackMissions(count: number): Mission[] {
    const missions: Mission[] = [];
    const values = [10, 20, 25, 30, 40, 50, 60, 75, 80, 99];
    let virtualStackSize = 0;

    for (let i = 0; i < count; i++) {
      const val = values[Math.floor(Math.random() * values.length)];
      if (virtualStackSize === 0) {
        missions.push({
          id: `stack_m_${i}_${Date.now()}`,
          roomType: 'stack',
          title: `LIFO Altar: Push ${val}`,
          instruction: `PUSH ${val} onto the top of the Stack.`,
          operation: 'PUSH',
          expectedValue: val,
          hint: 'Approach the PUSH crystal or press [P] / tap PUSH button.',
          explanation: `You pushed ${val} onto the Stack! In LIFO (Last In, First Out), new elements are placed on top. If a POP is called next, ${val} will be the first item removed.`,
          xpReward: 30,
          coinReward: 20,
          gemReward: 1,
          completed: false
        });
        virtualStackSize++;
      } else {
        const choice = Math.random();
        if (choice < 0.45) {
          missions.push({
            id: `stack_m_${i}_${Date.now()}`,
            roomType: 'stack',
            title: `LIFO Altar: Push ${val}`,
            instruction: `PUSH ${val} onto the top of the Stack.`,
            operation: 'PUSH',
            expectedValue: val,
            hint: 'A new element sits on the very top of the stack.',
            explanation: `You pushed ${val} onto the Stack! It now sits at the top of the stack and is the first element accessible for peek or pop.`,
            xpReward: 30,
            coinReward: 20,
            gemReward: 1,
            completed: false
          });
          virtualStackSize++;
        } else if (choice < 0.75 && virtualStackSize > 0) {
          missions.push({
            id: `stack_m_${i}_${Date.now()}`,
            roomType: 'stack',
            title: `LIFO Altar: Pop Top Element`,
            instruction: `POP the top element off the Stack.`,
            operation: 'POP',
            hint: 'POP removes the most recently pushed element.',
            explanation: `You popped the top element off the Stack! In LIFO order, the most recently added item is always removed first, uncovering the element beneath it.`,
            xpReward: 35,
            coinReward: 25,
            gemReward: 2,
            completed: false
          });
          virtualStackSize--;
        } else {
          missions.push({
            id: `stack_m_${i}_${Date.now()}`,
            roomType: 'stack',
            title: `LIFO Altar: Peek Top Element`,
            instruction: `PEEK at the top value without removing it.`,
            operation: 'PEEK',
            hint: 'PEEK inspects the top element leaving the stack intact.',
            explanation: `You peeked at the top of the Stack! PEEK inspects the top item in O(1) time without modifying or removing it.`,
            xpReward: 25,
            coinReward: 15,
            gemReward: 1,
            completed: false
          });
        }
      }
    }
    return missions;
  }

  private static generateQueueMissions(count: number): Mission[] {
    const missions: Mission[] = [];
    const values = [12, 24, 36, 48, 55, 64, 72, 85, 90];
    let virtualQueueSize = 0;

    for (let i = 0; i < count; i++) {
      const val = values[Math.floor(Math.random() * values.length)];
      if (virtualQueueSize === 0) {
        missions.push({
          id: `queue_m_${i}_${Date.now()}`,
          roomType: 'queue',
          title: `FIFO Conduit: Enqueue ${val}`,
          instruction: `ENQUEUE ${val} into the rear of the Queue.`,
          operation: 'ENQUEUE',
          expectedValue: val,
          hint: 'ENQUEUE adds elements to the REAR of the line.',
          explanation: `You enqueued ${val} into the rear of the Queue! In FIFO (First In, First Out), incoming elements wait in line to be serviced in exact order of arrival.`,
          xpReward: 30,
          coinReward: 20,
          gemReward: 1,
          completed: false
        });
        virtualQueueSize++;
      } else {
        const choice = Math.random();
        if (choice < 0.5) {
          missions.push({
            id: `queue_m_${i}_${Date.now()}`,
            roomType: 'queue',
            title: `FIFO Conduit: Enqueue ${val}`,
            instruction: `ENQUEUE ${val} into the rear of the Queue.`,
            operation: 'ENQUEUE',
            expectedValue: val,
            hint: 'Elements wait their turn in FIFO order.',
            explanation: `You added ${val} to the queue's REAR! It will wait its turn behind all items enqueued prior to it.`,
            xpReward: 30,
            coinReward: 20,
            gemReward: 1,
            completed: false
          });
          virtualQueueSize++;
        } else if (choice < 0.8 && virtualQueueSize > 0) {
          missions.push({
            id: `queue_m_${i}_${Date.now()}`,
            roomType: 'queue',
            title: `FIFO Conduit: Dequeue Front`,
            instruction: `DEQUEUE the front element from the Queue.`,
            operation: 'DEQUEUE',
            hint: 'DEQUEUE removes the first element that arrived.',
            explanation: `You dequeued the front item from the Queue! In FIFO order, the item that arrived earliest is always serviced and removed first.`,
            xpReward: 35,
            coinReward: 25,
            gemReward: 2,
            completed: false
          });
          virtualQueueSize--;
        } else {
          missions.push({
            id: `queue_m_${i}_${Date.now()}`,
            roomType: 'queue',
            title: `FIFO Conduit: Inspect Front`,
            instruction: `Inspect FRONT of the Queue.`,
            operation: 'FRONT',
            hint: 'FRONT reveals the next item to be serviced.',
            explanation: `You inspected FRONT! It reveals the next item in line to be dequeued without altering the queue.`,
            xpReward: 25,
            coinReward: 15,
            gemReward: 1,
            completed: false
          });
        }
      }
    }
    return missions;
  }

  private static generateLinkedListMissions(count: number): Mission[] {
    const missions: Mission[] = [];
    const values = [15, 28, 42, 59, 73, 88, 95];

    missions.push({
      id: `ll_m_0_${Date.now()}`,
      roomType: 'linkedlist',
      title: 'Chain Node: Insert At Head',
      instruction: `INSERT ${values[0]} at the HEAD of the list.`,
      operation: 'LL_INSERT_HEAD',
      expectedValue: values[0],
      hint: 'The new node becomes the starting pointer.',
      explanation: `You inserted ${values[0]} at the HEAD! The head pointer was updated to point to this new node, making it the starting element in O(1) time.`,
      xpReward: 35,
      coinReward: 25,
      gemReward: 1,
      completed: false
    });

    missions.push({
      id: `ll_m_1_${Date.now()}`,
      roomType: 'linkedlist',
      title: 'Chain Node: Insert At Tail',
      instruction: `INSERT ${values[1]} at the TAIL of the list.`,
      operation: 'LL_INSERT_TAIL',
      expectedValue: values[1],
      hint: 'Appends to the end of the node chain.',
      explanation: `You inserted ${values[1]} at the TAIL! The last node's 'next' pointer was linked to this new node, extending the chain.`,
      xpReward: 35,
      coinReward: 25,
      gemReward: 1,
      completed: false
    });

    missions.push({
      id: `ll_m_2_${Date.now()}`,
      roomType: 'linkedlist',
      title: 'Chain Node: Search Node',
      instruction: `SEARCH for node value ${values[0]}.`,
      operation: 'LL_SEARCH',
      expectedValue: values[0],
      hint: 'Traverses nodes sequentially from head to find match.',
      explanation: `You searched for node ${values[0]}! The pointer traversed sequentially from HEAD node-by-node until finding the target.`,
      xpReward: 40,
      coinReward: 30,
      gemReward: 2,
      completed: false
    });

    missions.push({
      id: `ll_m_3_${Date.now()}`,
      roomType: 'linkedlist',
      title: 'Chain Node: Delete Head',
      instruction: `DELETE the HEAD node to repair the chain.`,
      operation: 'LL_DELETE_HEAD',
      hint: 'Updates head pointer to next node.',
      explanation: `You deleted the HEAD node! The list head pointer moved forward to the next node in O(1) time.`,
      xpReward: 40,
      coinReward: 30,
      gemReward: 2,
      completed: false
    });

    return missions;
  }

  private static generateBSTMissions(count: number): Mission[] {
    const missions: Mission[] = [
      {
        id: `bst_m_0_${Date.now()}`,
        roomType: 'bst',
        title: 'Rune Tree: Insert Root 50',
        instruction: 'INSERT key 50 into the Binary Search Tree.',
        operation: 'BST_INSERT',
        expectedValue: 50,
        hint: 'Root of the BST sets the central balance.',
        explanation: 'You inserted Root 50 into the BST! The root establishes the central pivot for the entire binary search tree hierarchy.',
        xpReward: 40,
        coinReward: 30,
        gemReward: 2,
        completed: false
      },
      {
        id: `bst_m_1_${Date.now()}`,
        roomType: 'bst',
        title: 'Rune Tree: Insert Left Branch 25',
        instruction: 'INSERT key 25 (Left < 50).',
        operation: 'BST_INSERT',
        expectedValue: 25,
        hint: 'Values less than the parent go to the LEFT subtree.',
        explanation: 'You inserted key 25! Since 25 < 50, BST rules placed it in the LEFT subtree, preserving sorted search structure.',
        xpReward: 40,
        coinReward: 30,
        gemReward: 2,
        completed: false
      },
      {
        id: `bst_m_2_${Date.now()}`,
        roomType: 'bst',
        title: 'Rune Tree: Insert Right Branch 75',
        instruction: 'INSERT key 75 (Right > 50).',
        operation: 'BST_INSERT',
        expectedValue: 75,
        hint: 'Values greater than the parent go to the RIGHT subtree.',
        explanation: 'You inserted key 75! Since 75 > 50, BST rules placed it in the RIGHT subtree.',
        xpReward: 40,
        coinReward: 30,
        gemReward: 2,
        completed: false
      },
      {
        id: `bst_m_3_${Date.now()}`,
        roomType: 'bst',
        title: 'Rune Tree: Search Rune 25',
        instruction: 'SEARCH for rune key 25 in the BST.',
        operation: 'BST_SEARCH',
        expectedValue: 25,
        hint: 'Follow path from root 50 -> left to 25.',
        explanation: 'You searched for key 25! The binary search path traversed root(50) -> left(25), cutting the search space in half at each step in O(log n) time.',
        xpReward: 45,
        coinReward: 35,
        gemReward: 2,
        completed: false
      },
      {
        id: `bst_m_4_${Date.now()}`,
        roomType: 'bst',
        title: 'Rune Tree: In-Order Traversal',
        instruction: 'Execute IN-ORDER Traversal (Left -> Root -> Right).',
        operation: 'BST_INORDER',
        hint: 'In-order traversal produces sorted ascending order!',
        explanation: 'You executed an In-Order traversal (Left -> Root -> Right)! This recursive visit outputs all tree keys in perfectly sorted ascending order.',
        xpReward: 50,
        coinReward: 40,
        gemReward: 3,
        completed: false
      }
    ];
    return missions;
  }

  private static generateGraphMissions(count: number): Mission[] {
    const missions: Mission[] = [
      {
        id: `graph_m_0_${Date.now()}`,
        roomType: 'graph',
        title: 'Portal Web: Breadth-First Search (BFS)',
        instruction: 'Execute BFS Traversal starting from Vertex [A].',
        operation: 'GRAPH_BFS',
        fromNode: 'A',
        hint: 'BFS explores neighbor-by-neighbor in expanding waves using a Queue.',
        explanation: 'You executed Breadth-First Search from vertex [A]! BFS uses a Queue to explore all direct neighbors level-by-level in expanding wave ripples.',
        xpReward: 50,
        coinReward: 40,
        gemReward: 3,
        completed: false
      },
      {
        id: `graph_m_1_${Date.now()}`,
        roomType: 'graph',
        title: 'Portal Web: Depth-First Search (DFS)',
        instruction: 'Execute DFS Traversal starting from Vertex [A].',
        operation: 'GRAPH_DFS',
        fromNode: 'A',
        hint: 'DFS dives deep along each branch using a Stack/Recursion.',
        explanation: 'You executed Depth-First Search from vertex [A]! DFS uses a Stack/Recursion to plunge as deep as possible down each path before backtracking.',
        xpReward: 50,
        coinReward: 40,
        gemReward: 3,
        completed: false
      },
      {
        id: `graph_m_2_${Date.now()}`,
        roomType: 'graph',
        title: 'Portal Web: Shortest Path A -> D',
        instruction: 'Find the Shortest Path from Vertex [A] to [D].',
        operation: 'GRAPH_SHORTEST_PATH',
        fromNode: 'A',
        toNode: 'D',
        hint: 'Find the minimum distance path across graph edges.',
        explanation: 'You calculated the Shortest Path from [A] to [D]! Graph algorithms evaluate edge connections to determine the minimum travel distance.',
        xpReward: 60,
        coinReward: 50,
        gemReward: 4,
        completed: false
      }
    ];
    return missions;
  }

  private static generateBossMissions(): Mission[] {
    return [
      {
        id: 'boss_m_1',
        roomType: 'boss',
        title: 'Data Core Trial I: Stack Overcharge',
        instruction: 'PUSH 99 onto the Core Stack to stabilize energy resonance.',
        operation: 'PUSH',
        expectedValue: 99,
        hint: 'Push the core containment crystal.',
        explanation: 'You pushed 99 onto the Core Stack! LIFO overcharge placed the containment crystal at the top of the stack, stabilizing resonance.',
        xpReward: 100,
        coinReward: 100,
        gemReward: 5,
        completed: false
      },
      {
        id: 'boss_m_2',
        roomType: 'boss',
        title: 'Data Core Trial II: Queue Dispatch',
        instruction: 'DEQUEUE corrupt memory token from the Core Queue.',
        operation: 'DEQUEUE',
        hint: 'Discharge the first corrupted packet.',
        explanation: 'You dequeued the corrupt packet! FIFO order safely discharged the earliest corrupted memory block from the front of the queue.',
        xpReward: 120,
        coinReward: 120,
        gemReward: 5,
        completed: false
      },
      {
        id: 'boss_m_3',
        roomType: 'boss',
        title: 'Data Core Trial III: BST Rune Align',
        instruction: 'SEARCH for Master Key 77 in the BST Core Matrix.',
        operation: 'BST_SEARCH',
        expectedValue: 77,
        hint: 'Follow the binary search tree path to locate master key.',
        explanation: 'You located Master Key 77 in the BST! Binary search tree path comparison located the master key in O(log n) time.',
        xpReward: 150,
        coinReward: 150,
        gemReward: 10,
        completed: false
      },
      {
        id: 'boss_m_4',
        roomType: 'boss',
        title: 'Data Core Final Trial: Graph Escape Route',
        instruction: 'Execute BFS from Core Node [NEXUS] to unlock Dungeon Exit.',
        operation: 'GRAPH_BFS',
        fromNode: 'NEXUS',
        hint: 'Broadcast escape waves across all connected portal nodes.',
        explanation: 'You broadcasted BFS from [NEXUS]! Network wave ripples mapped all escape coordinates and unlocked the final Dungeon Exit!',
        xpReward: 250,
        coinReward: 300,
        gemReward: 20,
        completed: false
      }
    ];
  }
}
