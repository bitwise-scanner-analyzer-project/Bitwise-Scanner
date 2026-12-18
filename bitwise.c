
#include <stdio.h>
#include <stdlib.h>

unsigned int binaryConvert(unsigned int n) {
    return n;
}

unsigned int bitwiseOperation(unsigned int a, unsigned int b, int op) {
    switch (op) {
        case 1: return a & b;
        case 2: return a | b;
        case 3: return a ^ b;
        case 4: return ~a;
        default: return 0;
    }
}

int countSetBits(unsigned int n) {
    int count = 0;

    while (n != 0) {
        count += n & 1U;
        n >>= 1;
    }

    return count;
}

int inspectBit(unsigned int n, int position) {
    return (n >> position) & 1U;
}

unsigned int shiftOperation(unsigned int n, int position, int direction) {
    if (direction == 1)
        return n << position;

    return n >> position;
}

int main(int argc, char *argv[]) {
    if (argc < 3) {
        printf("ERROR: Insufficient arguments\n");
        return 1;
    }

    int operation = atoi(argv[1]);
    unsigned int a = (unsigned int)strtoul(argv[2], NULL, 10);
    unsigned int b = 0;
    unsigned int result = 0;

    switch (operation) {
        case 1:
            result = binaryConvert(a);
            printf("%u\n", result);
            break;

        case 2:
            if (argc < 5) return 1;
            b = (unsigned int)strtoul(argv[3], NULL, 10);
            result = bitwiseOperation(a, b, atoi(argv[4]));
            printf("%u\n", result);
            break;

        case 3:
            printf("%d\n", countSetBits(a));
            break;

        case 4:
            if (argc < 4) return 1;
            printf("%d\n", inspectBit(a, atoi(argv[3])));
            break;

        case 5:
            if (argc < 5) return 1;
            result = shiftOperation(a, atoi(argv[3]), atoi(argv[4]));
            printf("%u\n", result);
            break;

        default:
            printf("ERROR: Invalid operation\n");
            return 1;
    }

    return 0;
}

